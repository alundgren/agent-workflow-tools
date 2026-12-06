import { mkdirSync } from "node:fs"
import { join } from "node:path"
import { parseArgs } from "node:util"
import { _electron, chromium } from "playwright"
import type { ElectronApplication, Page } from "playwright"

interface Size {
  readonly width: number
  readonly height: number
}

interface Finding {
  readonly kind: string
  readonly where: string
  readonly detail: string
}

interface PageReport {
  readonly failures: Finding[]
  readonly observations: Finding[]
  readonly chrome: string[]
}

interface RunReport extends PageReport {
  readonly target: string
  readonly size: string
  readonly theme: string
  readonly screenshot: string | undefined
}

interface InspectOptions {
  readonly minText: number
  readonly minTarget: number
  readonly chrome: string | undefined
}

const { values } = parseArgs({
  options: {
    url: { type: "string" },
    routes: { type: "string", default: "/" },
    electron: { type: "string" },
    channel: { type: "string" },
    sizes: { type: "string", default: "1280x800,640x400,375x812" },
    themes: { type: "string", default: "light,dark" },
    chrome: { type: "string" },
    screenshots: { type: "string" },
    "min-text": { type: "string", default: "12" },
    "min-target": { type: "string", default: "24" },
    wait: { type: "string", default: "300" },
    json: { type: "boolean", default: false },
  },
})

if (!values.url === !values.electron) {
  console.error("Pass either --url <base url> or --electron <app entry>.")
  process.exit(2)
}

const sizes: Size[] = values.sizes.split(",").map((s) => {
  const [width, height] = s.split("x").map(Number)
  return { width, height }
})
const themes = values.themes.split(",") as Array<"light" | "dark">
const options: InspectOptions = {
  minText: Number(values["min-text"]),
  minTarget: Number(values["min-target"]),
  chrome: values.chrome,
}
const waitMs = Number(values.wait)
if (values.screenshots) mkdirSync(values.screenshots, { recursive: true })

function inspectPage(opts: InspectOptions): PageReport {
  const failures: Finding[] = []
  const observations: Finding[] = []
  const describe = (el: Element) => {
    const text = (el.getAttribute("aria-label") ?? (el as HTMLElement).innerText ?? "").trim().replace(/\s+/g, " ")
    const id = el.id ? `#${el.id}` : ""
    return `${el.tagName.toLowerCase()}${id}${text ? ` "${text.slice(0, 60)}"` : ""}`
  }
  const isVisible = (el: Element) => {
    const rect = el.getBoundingClientRect()
    const style = getComputedStyle(el)
    return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && Number(style.opacity) > 0
  }
  const controlSelector =
    "button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=tab], [role=menuitem], [role=checkbox], [role=switch], [role=radio], [role=combobox], [role=slider], [tabindex]:not([tabindex='-1'])"

  const root = document.scrollingElement ?? document.documentElement
  if (root.scrollWidth > root.clientWidth + 1) {
    failures.push({ kind: "page-horizontal-scroll", where: "document", detail: `${root.scrollWidth - root.clientWidth}px wider than the window` })
  }

  const elements = Array.from(document.body.querySelectorAll("*")).filter(isVisible)
  for (const el of elements) {
    const style = getComputedStyle(el)
    const hidesX = style.overflowX === "hidden" || style.overflowX === "clip"
    const hidesY = style.overflowY === "hidden" || style.overflowY === "clip"
    const cutX = hidesX && el.scrollWidth > el.clientWidth + 1 && style.textOverflow !== "ellipsis"
    const cutY = hidesY && el.scrollHeight > el.clientHeight + 1 && style.webkitLineClamp === "none"
    if ((cutX || cutY) && (el as HTMLElement).innerText?.trim()) {
      failures.push({ kind: "clipped-content", where: describe(el), detail: cutX ? `${el.scrollWidth - el.clientWidth}px cut horizontally` : `${el.scrollHeight - el.clientHeight}px cut vertically` })
    }
    if (style.textTransform === "uppercase" && (el as HTMLElement).innerText?.trim()) {
      observations.push({ kind: "css-uppercase", where: describe(el), detail: "text-transform: uppercase" })
    }
    if (el.hasAttribute("title")) {
      observations.push({ kind: "native-title", where: describe(el), detail: el.getAttribute("title") ?? "" })
    }
  }

  const controls = Array.from(document.querySelectorAll(controlSelector)).filter(isVisible)
  for (const control of controls) {
    const rect = control.getBoundingClientRect()
    if (getComputedStyle(control).pointerEvents === "none") continue
    if (rect.width < opts.minTarget || rect.height < opts.minTarget) {
      observations.push({ kind: "small-target", where: describe(control), detail: `${Math.round(rect.width)}×${Math.round(rect.height)}px` })
    }
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue
    const hit = document.elementFromPoint(x, y)
    if (hit && !control.contains(hit) && !hit.contains(control)) {
      failures.push({ kind: "covered-control", where: describe(control), detail: `covered by ${describe(hit)}` })
    }
    const text = (control as HTMLElement).innerText?.trim() ?? ""
    if (/^[←-⯿☀-➿]$/u.test(text) || /^\p{Extended_Pictographic}$/u.test(text)) {
      observations.push({ kind: "glyph-icon", where: describe(control), detail: `uses "${text}" as an icon` })
    }
  }

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const runs: Array<{ owner: Element; rect: DOMRect }> = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const owner = node.parentElement
    if (!owner || !node.textContent?.trim() || !isVisible(owner)) continue
    const fontSize = parseFloat(getComputedStyle(owner).fontSize)
    if (fontSize < opts.minText) {
      observations.push({ kind: "small-text", where: describe(owner), detail: `${fontSize}px` })
    }
    const range = document.createRange()
    range.selectNodeContents(node)
    for (const rect of Array.from(range.getClientRects())) {
      if (rect.width > 0 && rect.height > 0) runs.push({ owner, rect })
    }
  }
  for (let i = 0; i < runs.length && i < 2000; i++) {
    for (let j = i + 1; j < runs.length && j < 2000; j++) {
      const a = runs[i]
      const b = runs[j]
      if (a.owner === b.owner) continue
      const w = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left)
      const h = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top)
      if (w > 2 && h > 2) {
        failures.push({ kind: "overlapping-text", where: describe(a.owner), detail: `overlaps ${describe(b.owner)} by ${Math.round(w)}×${Math.round(h)}px` })
      }
    }
  }

  const chrome = opts.chrome
    ? Array.from(document.querySelectorAll(opts.chrome)).flatMap((region) =>
        Array.from(region.querySelectorAll(controlSelector)).filter(isVisible).map(describe),
      )
    : []

  const unique = (findings: Finding[]) => {
    const seen = new Set<string>()
    return findings.filter((f) => {
      const key = `${f.kind}|${f.where}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }
  return { failures: unique(failures), observations: unique(observations), chrome }
}

async function capture(page: Page, target: string, size: Size, theme: string, errors: string[]): Promise<RunReport> {
  await page.waitForLoadState("networkidle").catch(() => undefined)
  await page.waitForTimeout(waitMs)
  const report = await page.evaluate(inspectPage, options)
  for (const message of errors.splice(0)) {
    report.failures.push({ kind: "console-error", where: target, detail: message })
  }
  const label = `${size.width}x${size.height}`
  let screenshot: string | undefined
  if (values.screenshots) {
    const name = `${target.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "root"}-${label}-${theme}.png`
    screenshot = join(values.screenshots, name)
    await page.screenshot({ path: screenshot, fullPage: true })
  }
  return { target, size: label, theme, screenshot, ...report }
}

function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))
  return errors
}

async function inspectWeb(baseUrl: string): Promise<RunReport[]> {
  const browser = await chromium.launch({ channel: values.channel })
  const reports: RunReport[] = []
  try {
    const page = await browser.newPage()
    const errors = watchErrors(page)
    for (const route of values.routes.split(",")) {
      for (const theme of themes) {
        await page.emulateMedia({ colorScheme: theme })
        for (const size of sizes) {
          await page.setViewportSize(size)
          await page.goto(new URL(route, baseUrl).href)
          reports.push(await capture(page, route, size, theme, errors))
        }
      }
    }
  } finally {
    await browser.close()
  }
  return reports
}

async function inspectElectron(entry: string): Promise<RunReport[]> {
  const app: ElectronApplication = await _electron.launch({ args: [entry] })
  const reports: RunReport[] = []
  try {
    const page = await app.firstWindow()
    const errors = watchErrors(page)
    await page.waitForLoadState("domcontentloaded")
    for (const theme of themes) {
      await app.evaluate(({ nativeTheme }, source) => {
        nativeTheme.themeSource = source
      }, theme)
      for (const size of sizes) {
        await app.evaluate(({ BrowserWindow }, s) => {
          BrowserWindow.getAllWindows()[0]?.setContentSize(s.width, s.height)
        }, size)
        reports.push(await capture(page, "window", size, theme, errors))
      }
    }
  } finally {
    await app.close()
  }
  return reports
}

const reports = values.url ? await inspectWeb(values.url) : await inspectElectron(values.electron!)
const failed = reports.some((r) => r.failures.length > 0)

if (values.json) {
  console.log(JSON.stringify(reports, null, 2))
} else {
  for (const r of reports) {
    console.log(`\n${r.target} ${r.size} ${r.theme}${r.screenshot ? ` → ${r.screenshot}` : ""}`)
    for (const f of r.failures) console.log(`  FAIL ${f.kind}: ${f.where} (${f.detail})`)
    for (const o of r.observations) console.log(`  note ${o.kind}: ${o.where} (${o.detail})`)
    if (r.chrome.length) console.log(`  chrome: ${r.chrome.join(", ")}`)
  }
}
process.exit(failed ? 1 : 0)
