import { spawnSync } from "node:child_process"
import { dirname, join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { parseArgs } from "node:util"

const here = dirname(fileURLToPath(import.meta.url))
const fixtures = join(here, "fixtures")
const { values } = parseArgs({ options: { channel: { type: "string" }, electron: { type: "boolean", default: false } } })

interface Case {
  readonly name: string
  readonly args: string[]
  readonly exit: number
  readonly failures?: string[]
  readonly observations?: string[]
  readonly noFailures?: boolean
}

const web = (file: string) => ["--url", pathToFileURL(join(fixtures, file)).href, "--routes", file, "--sizes", "1280x800", "--themes", "light"]
const channel = values.channel ? ["--channel", values.channel] : []

const cases: Case[] = [
  { name: "correct layout", args: [...web("correct-layout.html"), ...channel], exit: 0, noFailures: true, observations: ["truncated-text"] },
  { name: "correct native dialog", args: [...web("correct-native-dialog.html"), ...channel], exit: 0, noFailures: true },
  { name: "correct ARIA modal", args: [...web("correct-aria-modal.html"), ...channel], exit: 0, noFailures: true },
  {
    name: "planted defects",
    args: [...web("defects.html"), ...channel, "--primary", ".primary"],
    exit: 1,
    failures: [
      "page-horizontal-scroll",
      "clipped-content",
      "covered-control",
      "unreachable-control",
      "overlapping-text",
      "multiple-primary",
      "console-error",
    ],
    observations: ["glyph-icon", "truncated-label", "wrapped-label", "small-text", "native-title", "covered-text"],
  },
  { name: "content cut by body", args: [...web("defects-body-hidden.html"), ...channel], exit: 1, failures: ["clipped-content", "unreachable-control"] },
]

if (values.electron) {
  const app = join(fixtures, "app")
  cases.push(
    { name: "electron without --window", args: ["--electron", app, "--themes", "light"], exit: 2 },
    {
      name: "electron clamped size",
      args: ["--electron", app, "--window", "defects", "--sizes", "1280x800,375x812", "--themes", "light,dark"],
      exit: 2,
      failures: ["control-in-drag-region", "covered-control", "overlapping-text"],
    },
  )
}

let failed = 0
for (const c of cases) {
  const run = spawnSync(process.execPath, [join(here, "ui-inspect.ts"), ...c.args, "--json"], { encoding: "utf8" })
  const problems: string[] = []
  if (run.status !== c.exit) problems.push(`exit ${run.status}, expected ${c.exit}: ${run.stderr.trim().split("\n")[0] ?? ""}`)
  if (run.stdout.trim()) {
    const reports = JSON.parse(run.stdout) as Array<{ failures: Array<{ kind: string; where: string }>; observations: Array<{ kind: string }> }>
    const failures = new Set(reports.flatMap((r) => r.failures.map((f) => f.kind)))
    const observations = new Set(reports.flatMap((r) => r.observations.map((o) => o.kind)))
    if (c.noFailures && failures.size) {
      problems.push(`false positives: ${reports.flatMap((r) => r.failures.map((f) => `${f.kind} ${f.where}`)).join("; ")}`)
    }
    for (const kind of c.failures ?? []) if (!failures.has(kind)) problems.push(`missed failure ${kind}`)
    for (const kind of c.observations ?? []) if (!observations.has(kind)) problems.push(`missed observation ${kind}`)
  }
  console.log(`${problems.length ? "FAIL" : "ok  "} ${c.name}`)
  for (const p of problems) console.log(`     ${p}`)
  if (problems.length) failed++
}
process.exit(failed ? 1 : 0)
