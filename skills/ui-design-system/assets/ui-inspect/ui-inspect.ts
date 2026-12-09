import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync } from "node:fs"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { parseArgs } from "node:util"
import { _electron, chromium } from "@playwright/test"
import type { ElectronApplication, Page } from "@playwright/test"

export interface Size {
  readonly width: number
  readonly height: number
}

export interface Finding {
  readonly kind: string
  readonly where: string
  readonly detail: string
}

export interface ScanOptions {
  readonly minText: number
  readonly minTarget: number
  readonly chrome?: string
  readonly ignore?: string
  readonly primary?: string
}

export interface PageReport {
  readonly failures: Finding[]
  readonly observations: Finding[]
  readonly chrome: string[]
  readonly appearance: { readonly prefersDark: boolean; readonly background: string }
}

export interface InspectOptions extends ScanOptions {
  readonly ready?: string
  readonly readyTimeoutMs?: number
  readonly settleMs?: number
  readonly screenshot?: string
  readonly blur?: boolean
  readonly hide?: string
}

export interface RunReport extends PageReport {
  readonly target: string
  readonly requested: string
  readonly measured: string
  readonly theme: string
  readonly zoom: number
  readonly incomplete: string | undefined
  readonly screenshots: string[]
}

export type State = (context: { page: Page; app?: ElectronApplication; baseUrl?: string }) => Promise<void>

function scan(opts: ScanOptions): PageReport {
  const failures: Finding[] = []
  const observations: Finding[] = []
  const styles = new Map<Element, CSSStyleDeclaration>()
  const style = (el: Element) => {
    let s = styles.get(el)
    if (!s) {
      s = getComputedStyle(el)
      styles.set(el, s)
    }
    return s
  }
  const describe = (el: Element) => {
    const parts: string[] = []
    for (let a: Element | null = el; a && a !== document.documentElement && parts.length < 3; a = a.parentElement) {
      const cls = Array.from(a.classList).slice(0, 2).map((c) => `.${c}`).join("")
      parts.unshift(`${a.tagName.toLowerCase()}${a.id ? `#${a.id}` : cls}`)
    }
    const text = (el.getAttribute("aria-label") ?? (el as HTMLElement).innerText ?? "").trim().replace(/\s+/g, " ")
    const r = el.getBoundingClientRect()
    return `${parts.join(" > ")}${text ? ` "${text.slice(0, 50)}"` : ""} @${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}×${Math.round(r.height)}`
  }
  const shown = (el: Element) => {
    const r = el.getBoundingClientRect()
    if (r.width === 0 || r.height === 0) return false
    return el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
  }
  const visuallyHidden = (el: Element) => {
    for (let a: Element | null = el; a; a = a.parentElement) {
      const r = a.getBoundingClientRect()
      const s = style(a)
      if ((r.width <= 1 || r.height <= 1) && s.overflow !== "visible") return true
      if (s.clipPath === "inset(50%)" || /^rect\(0(px)?,? 0(px)?,? 0(px)?,? 0(px)?\)$/.test(s.clip)) return true
    }
    return false
  }
  const ignored = (el: Element) => (opts.ignore ? el.closest(opts.ignore) !== null : false)
  const modals = Array.from(document.querySelectorAll("dialog:modal, [aria-modal='true'], [role='dialog']")).filter(shown)
  const background = (el: Element) => {
    if (el.closest("[inert], [aria-hidden='true']")) return true
    if (modals.length === 0) return false
    return !modals.some((m) => m.contains(el)) && !el.closest(":popover-open")
  }
  const skip = (el: Element) => !shown(el) || ignored(el) || background(el)
  const visibleRect = (el: Element, rect: DOMRect | DOMRectReadOnly) => {
    let { left, top, right, bottom } = rect
    for (let a: Element | null = el; a; a = a.parentElement) {
      const s = style(a)
      const r = a.getBoundingClientRect()
      if (s.overflowX !== "visible") {
        left = Math.max(left, r.left)
        right = Math.min(right, r.right)
      }
      if (s.overflowY !== "visible") {
        top = Math.max(top, r.top)
        bottom = Math.min(bottom, r.bottom)
      }
      if (s.position === "fixed") break
    }
    left = Math.max(left, 0)
    top = Math.max(top, 0)
    right = Math.min(right, innerWidth)
    bottom = Math.min(bottom, innerHeight)
    return right - left > 1 && bottom - top > 1 ? { left, top, right, bottom } : undefined
  }
  const controlSelector =
    "button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=tab], [role=menuitem], [role=checkbox], [role=switch], [role=radio], [role=combobox], [role=slider], [tabindex]:not([tabindex='-1'])"

  const root = document.scrollingElement ?? document.documentElement
  if (root.scrollWidth > root.clientWidth + 1) {
    failures.push({ kind: "page-horizontal-scroll", where: "document", detail: `${root.scrollWidth - root.clientWidth}px wider than the window` })
  }

  const clipped: Array<{ el: Element; finding: Finding }> = []
  const candidates = [document.documentElement, document.body, ...Array.from(document.body.querySelectorAll("*"))]
  for (const el of candidates) {
    if (skip(el) || visuallyHidden(el)) continue
    const s = style(el)
    const hidesX = s.overflowX === "hidden" || s.overflowX === "clip"
    const hidesY = s.overflowY === "hidden" || s.overflowY === "clip"
    const cutX = hidesX && el.scrollWidth > el.clientWidth + 1
    const cutY = hidesY && el.scrollHeight > el.clientHeight + 1 && s.webkitLineClamp === "none"
    if (cutX && s.textOverflow === "ellipsis") {
      observations.push({ kind: "truncated-text", where: describe(el), detail: `${el.scrollWidth - el.clientWidth}px hidden behind an ellipsis` })
    } else if (cutX || cutY) {
      clipped.push({
        el,
        finding: {
          kind: "clipped-content",
          where: describe(el),
          detail: cutX ? `${el.scrollWidth - el.clientWidth}px cut horizontally` : `${el.scrollHeight - el.clientHeight}px cut vertically`,
        },
      })
    }
    if (s.textTransform === "uppercase" && (el as HTMLElement).innerText?.trim()) {
      observations.push({ kind: "css-uppercase", where: describe(el), detail: "text-transform: uppercase" })
    }
    if (el.hasAttribute("title") && el.tagName !== "IFRAME") {
      observations.push({ kind: "native-title", where: describe(el), detail: el.getAttribute("title") ?? "" })
    }
    if (el.tagName === "IFRAME") {
      observations.push({ kind: "skipped-frame", where: describe(el), detail: "frame content was not inspected" })
    }
    if (el.shadowRoot) {
      observations.push({ kind: "skipped-shadow-root", where: describe(el), detail: "shadow DOM was not inspected" })
    }
  }
  for (const c of clipped) {
    if (!clipped.some((o) => o !== c && c.el.contains(o.el))) failures.push(c.finding)
  }

  const primaries = opts.primary ? Array.from(document.querySelectorAll(opts.primary)).filter((el) => !skip(el)) : []
  if (primaries.length > 1) {
    failures.push({ kind: "multiple-primary", where: primaries.map(describe).join("; "), detail: `${primaries.length} primary actions visible` })
  }

  const controls = Array.from(document.querySelectorAll(controlSelector)).filter(
    (el) => !skip(el) && !visuallyHidden(el) && style(el).pointerEvents !== "none",
  )
  const savedScrolls = new Map<Element, readonly [number, number]>()
  const recordScroll = (el: Element) => {
    if (!savedScrolls.has(el)) savedScrolls.set(el, [el.scrollLeft, el.scrollTop])
  }
  for (const control of controls) {
    const s = style(control)
    const region = s.getPropertyValue("app-region") || s.getPropertyValue("-webkit-app-region")
    if (region === "drag") {
      failures.push({ kind: "control-in-drag-region", where: describe(control), detail: "app-region: drag swallows clicks" })
    }
    const rect = control.getBoundingClientRect()
    if (rect.width < opts.minTarget || rect.height < opts.minTarget) {
      observations.push({ kind: "small-target", where: describe(control), detail: `${Math.round(rect.width)}×${Math.round(rect.height)}px` })
    }
    const text = ((control as HTMLElement).innerText ?? "").replace(/[︎️]/g, "").trim()
    if (/^[×…←-⯿☀-➿]$/u.test(text) || /^\p{Extended_Pictographic}$/u.test(text)) {
      observations.push({ kind: "glyph-icon", where: describe(control), detail: `uses "${text}" as an icon` })
    }
    if (text && control.getClientRects().length === 1) {
      const tops = new Set<number>()
      const textWalker = document.createTreeWalker(control, NodeFilter.SHOW_TEXT)
      for (let t = textWalker.nextNode(); t; t = textWalker.nextNode()) {
        if (!t.textContent?.trim()) continue
        const owner = t.parentElement
        if (owner && visuallyHidden(owner)) continue
        const range = document.createRange()
        range.selectNodeContents(t)
        for (const r of Array.from(range.getClientRects())) {
          if (r.width > 0) tops.add(Math.round(r.top))
        }
      }
      if (tops.size > 1) observations.push({ kind: "wrapped-label", where: describe(control), detail: `label wraps onto ${tops.size} lines` })
    }
    if (control.scrollWidth > control.clientWidth + 1 && s.textOverflow === "ellipsis") {
      observations.push({ kind: "truncated-label", where: describe(control), detail: "label is cut by an ellipsis" })
    }
    let lockedScroll = false
    if (!visibleRect(control, control.getBoundingClientRect())) {
      const locked: Element[] = []
      for (let a = control.parentElement; a; a = a.parentElement) {
        recordScroll(a)
        const ls = style(a)
        if ([ls.overflowX, ls.overflowY].some((o) => o === "hidden" || o === "clip")) locked.push(a)
      }
      recordScroll(root)
      if (locked.includes(document.body) || locked.includes(document.documentElement)) locked.push(root)
      const before = locked.map((a) => [a.scrollLeft, a.scrollTop])
      control.scrollIntoView({ block: "center", inline: "center" })
      locked.forEach((a, i) => {
        if (a.scrollLeft !== before[i][0] || a.scrollTop !== before[i][1]) {
          lockedScroll = true
          a.scrollTo(before[i][0], before[i][1])
        }
      })
    }
    const vis = lockedScroll ? undefined : visibleRect(control, control.getBoundingClientRect())
    if (!vis) {
      failures.push({ kind: "unreachable-control", where: describe(control), detail: "scrolling cannot bring it into the window" })
      continue
    }
    const hit = document.elementFromPoint((vis.left + vis.right) / 2, (vis.top + vis.bottom) / 2)
    const labels = "labels" in control ? Array.from((control as HTMLInputElement).labels ?? []) : []
    const related = hit && (control.contains(hit) || hit.contains(control) || labels.some((l) => l.contains(hit)))
    if (hit && !related) {
      failures.push({ kind: "covered-control", where: describe(control), detail: `covered by ${describe(hit)}` })
    }
  }
  for (const [el, [x, y]] of savedScrolls) el.scrollTo(x, y)
  root.scrollTo(0, 0)

  const runs: Array<{ owner: Element; rect: { left: number; top: number; right: number; bottom: number } }> = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const owner = node.parentElement
    if (!owner || !node.textContent?.trim() || skip(owner) || visuallyHidden(owner)) continue
    const fontSize = parseFloat(style(owner).fontSize)
    if (fontSize < opts.minText) {
      observations.push({ kind: "small-text", where: describe(owner), detail: `${fontSize}px` })
    }
    const range = document.createRange()
    range.selectNodeContents(node)
    for (const r of Array.from(range.getClientRects())) {
      const rect = visibleRect(owner, r)
      if (rect) runs.push({ owner, rect })
    }
  }
  const limit = 3000
  if (runs.length > limit) {
    observations.push({ kind: "overlap-check-truncated", where: "document", detail: `${runs.length} text runs, compared the first ${limit}` })
  }
  const compared = runs.slice(0, limit)
  for (let i = 0; i < compared.length; i++) {
    const a = compared[i]
    const cx = (a.rect.left + a.rect.right) / 2
    const cy = (a.rect.top + a.rect.bottom) / 2
    const atCentre = document.elementFromPoint(cx, cy)
    if (atCentre && !a.owner.contains(atCentre) && !atCentre.contains(a.owner)) {
      observations.push({ kind: "covered-text", where: describe(a.owner), detail: `under ${describe(atCentre)}` })
    }
    for (let j = i + 1; j < compared.length; j++) {
      const b = compared[j]
      if (a.owner === b.owner || a.owner.contains(b.owner) || b.owner.contains(a.owner)) continue
      const w = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left)
      const h = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top)
      const shorter = Math.min(a.rect.bottom - a.rect.top, b.rect.bottom - b.rect.top)
      if (w <= 2 || h <= shorter * 0.4) continue
      const hit = document.elementFromPoint(
        (Math.max(a.rect.left, b.rect.left) + Math.min(a.rect.right, b.rect.right)) / 2,
        (Math.max(a.rect.top, b.rect.top) + Math.min(a.rect.bottom, b.rect.bottom)) / 2,
      )
      const painted = hit && [a.owner, b.owner].some((o) => o.contains(hit) || hit.contains(o))
      if (painted) {
        failures.push({ kind: "overlapping-text", where: describe(a.owner), detail: `overlaps ${describe(b.owner)} by ${Math.round(w)}×${Math.round(h)}px` })
      }
    }
  }

  const chrome = opts.chrome
    ? Array.from(document.querySelectorAll(opts.chrome)).flatMap((region) =>
        Array.from(region.querySelectorAll(controlSelector)).filter((el) => !skip(el)).map(describe),
      )
    : []
  const unique = (findings: Finding[]) => {
    const seen = new Set<string>()
    return findings.filter((f) => {
      const key = `${f.kind}|${f.where}|${f.detail}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }
  return {
    failures: unique(failures),
    observations: unique(observations),
    chrome,
    appearance: { prefersDark: matchMedia("(prefers-color-scheme: dark)").matches, background: getComputedStyle(document.body).backgroundColor },
  }
}

export function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))
  return errors
}

export async function inspectPage(page: Page, options: InspectOptions, errors: string[] = []): Promise<PageReport & { incomplete: string | undefined; screenshots: string[] }> {
  let incomplete: string | undefined
  if (options.ready) {
    await page
      .locator(options.ready)
      .first()
      .waitFor({ state: "visible", timeout: options.readyTimeoutMs ?? 10_000 })
      .catch(() => {
        incomplete = `ready selector ${options.ready} never became visible`
      })
  }
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  await page.waitForTimeout(options.settleMs ?? 300)
  const screenshots: string[] = []
  if (options.screenshot) {
    await page.screenshot({ path: options.screenshot })
    screenshots.push(options.screenshot)
    const extra = async (suffix: string, css: string) => {
      const path = options.screenshot!.replace(/\.png$/, `-${suffix}.png`)
      const handle = await page.addStyleTag({ content: css })
      await page.screenshot({ path })
      await handle.evaluate((node) => (node as Element).remove())
      screenshots.push(path)
    }
    if (options.hide) await extra("identity", `${options.hide} { visibility: hidden !important; }`)
    if (options.blur) await extra("blur", "html { filter: blur(10px) !important; }")
  }
  const report = await page.evaluate(scan, {
    minText: options.minText,
    minTarget: options.minTarget,
    chrome: options.chrome,
    ignore: options.ignore,
    primary: options.primary,
  })
  for (const message of errors.splice(0)) {
    report.failures.push({ kind: "console-error", where: page.url(), detail: message })
  }
  return { ...report, incomplete, screenshots }
}

export async function setElectronWindow(app: ElectronApplication, page: Page, size: Size, zoom: number): Promise<Size> {
  const win = await app.browserWindow(page)
  await win.evaluate(
    (w, s) => {
      if (w.isFullScreen()) w.setFullScreen(false)
      if (w.isMaximized()) w.unmaximize()
      w.setContentSize(s.width, s.height)
      w.webContents.setZoomFactor(s.zoom)
    },
    { ...size, zoom },
  )
  await page.waitForTimeout(200)
  const css = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }))
  return { width: Math.round(css.width * zoom), height: Math.round(css.height * zoom) }
}

export async function setElectronTheme(app: ElectronApplication, page: Page, theme: "light" | "dark"): Promise<void> {
  await app.evaluate(({ nativeTheme }, source) => {
    nativeTheme.themeSource = source
  }, theme)
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" })
}

function resolveElectron(entry: string): string | undefined {
  const dir = existsSync(entry) && statSync(entry).isDirectory() ? entry : dirname(entry)
  try {
    return createRequire(join(resolve(dir), "package.json"))("electron") as string
  } catch {
    return undefined
  }
}

function sameSize(a: Size, b: Size): boolean {
  return Math.abs(a.width - b.width) <= 2 && Math.abs(a.height - b.height) <= 2
}

function fileName(...parts: string[]): string {
  return `${parts.map((p) => p.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "root").join("-")}.png`
}

async function main(): Promise<number> {
  const { values } = parseArgs({
    options: {
      url: { type: "string" },
      routes: { type: "string", default: "/" },
      electron: { type: "string" },
      "electron-bin": { type: "string" },
      env: { type: "string", multiple: true, default: [] },
      window: { type: "string" },
      "disable-gpu": { type: "boolean", default: false },
      states: { type: "string" },
      sizes: { type: "string" },
      zoom: { type: "string", default: "1" },
      themes: { type: "string", default: "light,dark" },
      ready: { type: "string" },
      chrome: { type: "string" },
      ignore: { type: "string" },
      primary: { type: "string" },
      hide: { type: "string" },
      blur: { type: "boolean", default: false },
      channel: { type: "string" },
      screenshots: { type: "string" },
      "min-text": { type: "string", default: "12" },
      "min-target": { type: "string", default: "24" },
      settle: { type: "string", default: "300" },
      json: { type: "boolean", default: false },
    },
  })
  if (!values.url === !values.electron) throw new Error("Pass either --url <base url> or --electron <app entry>.")
  const parseSize = (s: string): Size => {
    const m = /^(\d+)[x×](\d+)$/.exec(s.trim())
    if (!m) throw new Error(`Bad size "${s}". Use WIDTHxHEIGHT.`)
    return { width: Number(m[1]), height: Number(m[2]) }
  }
  const sizes = (values.sizes ?? (values.electron ? "1280x800" : "1280x800,640x400,375x812")).split(",").map(parseSize)
  const zooms = values.zoom.split(",").map(Number)
  if (zooms.some((z) => !(z > 0))) throw new Error("Bad --zoom. Use factors such as 1,2.")
  const themes = values.themes.split(",").map((t) => t.trim())
  if (themes.some((t) => t !== "light" && t !== "dark" && t !== "none")) throw new Error("Bad --themes. Use light, dark, light,dark or none.")
  const states: Record<string, State> | undefined = values.states
    ? (await import(pathToFileURL(resolve(values.states)).href)).default
    : undefined
  if (values.screenshots) mkdirSync(values.screenshots, { recursive: true })
  const options: InspectOptions = {
    minText: Number(values["min-text"]),
    minTarget: Number(values["min-target"]),
    chrome: values.chrome,
    ignore: values.ignore,
    primary: values.primary,
    ready: values.ready,
    settleMs: Number(values.settle),
    blur: values.blur,
    hide: values.hide,
  }
  const reports: RunReport[] = []
  const shot = (...parts: string[]) => (values.screenshots ? join(values.screenshots, fileName(...parts)) : undefined)

  if (values.url) {
    const baseUrl = values.url
    const browser = await chromium.launch({ channel: values.channel })
    try {
      const page = await browser.newPage()
      const errors = watchErrors(page)
      const targets = states ? Object.keys(states) : values.routes.split(",")
      for (const target of targets) {
        for (const theme of themes as Array<"light" | "dark" | "none">) {
          if (theme !== "none") await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" })
          for (const size of sizes) {
            await page.setViewportSize(size)
            await page.goto(new URL(states ? "" : target, baseUrl).href)
            if (states) await states[target]({ page, baseUrl })
            const label = `${size.width}x${size.height}`
            const report = await inspectPage(page, { ...options, screenshot: shot(target, label, theme) }, errors)
            reports.push({ target, requested: label, measured: label, theme, zoom: 1, ...report })
          }
        }
      }
    } finally {
      await browser.close()
    }
  } else {
    const entry = values.electron!
    const profile = mkdtempSync(join(tmpdir(), "ui-inspect-"))
    const env: Record<string, string> = {}
    for (const [key, value] of Object.entries(process.env)) if (value !== undefined && key !== "ELECTRON_RUN_AS_NODE") env[key] = value
    for (const pair of values.env) {
      const at = pair.indexOf("=")
      env[pair.slice(0, at)] = pair.slice(at + 1).replaceAll("{profile}", profile)
    }
    const app = await _electron.launch({
      executablePath: values["electron-bin"] ?? resolveElectron(entry),
      args: [entry, `--user-data-dir=${profile}`, ...(values["disable-gpu"] ? ["--disable-gpu"] : [])],
      env,
    })
    const errorsByPage = new Map<Page, string[]>()
    const track = (p: Page) => {
      if (!errorsByPage.has(p)) errorsByPage.set(p, watchErrors(p))
    }
    app.on("window", track)
    try {
      await app.firstWindow()
      await new Promise((r) => setTimeout(r, 1000))
      const windows = app.windows().filter((p) => !p.isClosed() && !p.url().startsWith("devtools://"))
      windows.forEach(track)
      const titled = await Promise.all(windows.map(async (p) => ({ page: p, name: `${await p.title()} ${p.url()}` })))
      const match = values.window ? titled.filter((w) => w.name.includes(values.window!)) : titled
      if (match.length !== 1) {
        throw new Error(`Pick one window with --window. Open windows:\n${titled.map((w) => `  ${w.name}`).join("\n")}`)
      }
      const page = match[0].page
      const errors = errorsByPage.get(page)!
      const renderer = await page.evaluate(() => {
        const gl = document.createElement("canvas").getContext("webgl")
        const info = gl?.getExtension("WEBGL_debug_renderer_info")
        return gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "no WebGL"
      })
      const targets = states ? Object.keys(states) : ["window"]
      for (const target of targets) {
        if (states) await states[target]({ page, app })
        for (const theme of themes as Array<"light" | "dark" | "none">) {
          if (theme !== "none") await setElectronTheme(app, page, theme)
          for (const size of sizes) {
            for (const zoom of zooms) {
              const measured = await setElectronWindow(app, page, size, zoom)
              const label = `${size.width}x${size.height}`
              const report = await inspectPage(page, { ...options, screenshot: shot(target, label, theme, `zoom${zoom}`) }, errors)
              const notApplied = sameSize(measured, size) ? undefined : `window stayed at ${measured.width}x${measured.height}`
              report.observations.push({ kind: "renderer", where: "window", detail: renderer })
              reports.push({
                target,
                requested: label,
                measured: `${measured.width}x${measured.height}`,
                theme,
                zoom,
                ...report,
                incomplete: report.incomplete ?? notApplied,
              })
            }
          }
        }
      }
    } finally {
      const child = app.process()
      await Promise.race([app.close(), new Promise((_, reject) => setTimeout(() => reject(new Error("close timed out")), 10_000))]).catch(() =>
        child.kill("SIGKILL"),
      )
      rmSync(profile, { recursive: true, force: true })
    }
  }

  for (const group of Map.groupBy(reports, (r) => `${r.target}|${r.requested}|${r.zoom}`).values()) {
    const backgrounds = new Set(group.map((r) => r.appearance.background))
    if (group.length > 1 && backgrounds.size === 1) {
      group[0].observations.push({ kind: "theme-unchanged", where: group[0].target, detail: "light and dark rendered the same background" })
    }
  }

  if (values.json) {
    console.log(JSON.stringify(reports, null, 2))
  } else {
    for (const r of reports) {
      const size = r.measured === r.requested ? r.requested : `${r.requested} (measured ${r.measured})`
      console.log(`\n${r.target} ${size} ${r.theme}${r.zoom !== 1 ? ` zoom ${r.zoom}` : ""}${r.screenshots.length ? ` → ${r.screenshots.join(", ")}` : ""}`)
      if (r.incomplete) console.log(`  INCOMPLETE ${r.incomplete}`)
      for (const f of r.failures) console.log(`  FAIL ${f.kind}: ${f.where} (${f.detail})`)
      for (const o of r.observations) console.log(`  note ${o.kind}: ${o.where} (${o.detail})`)
      if (r.chrome.length) console.log(`  chrome: ${r.chrome.join(", ")}`)
    }
  }
  if (reports.some((r) => r.incomplete)) return 2
  return reports.some((r) => r.failures.length > 0) ? 1 : 0
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(
    (code) => process.exit(code),
    (error: unknown) => {
      console.error(error instanceof Error ? error.message : error)
      process.exit(2)
    },
  )
}
