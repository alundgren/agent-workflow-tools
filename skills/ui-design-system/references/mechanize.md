# Moving measurable rules into tools

A rule that a tool can measure is checked by the tool every time. Prose for the same rule is
read some of the time and applied unevenly. The `audit-agent-guidance` skill covers the same
move for agent guidance in general.

Use the project's own lint, test and command runner. Keep fast checks in the usual edit loop
and run slower ones once per UI change. A check earns its place by the failure it catches; a
rule that would cost more to check than it saves stays a judgment rule.

A new check lands green: fix the existing violations in the same change, or keep the rule as a
judgment rule until they are fixed. Delete the prose in the change that makes the check pass.

## Source checks

These read the code and docs and run with the normal lint (no browser required, so they can
land even in a docs-only adoption change):

| Rule | Typical check |
| --- | --- |
| Docs name real things | A fast Node script that checks every link, anchor, token, CSS class and component path named in `docs/design/` exists, and no `{placeholder}` or `YYYY-MM-DD` date stamp remains |
| Token pairs meet contrast | A pure-Node contrast check reading real hex values from the token file and asserting 4.5:1 (text) and 3:1 (large text/icons) on every declared surface pair |
| Colours, shadows, radii and fonts come from tokens | A lint that rejects literals outside the token files |
| Controls come from the shared component set | A lint that rejects bare native controls or hand-rolled widget roles outside the component folder |
| Stacking uses the layer scale | A lint or test that every `z-index` is a layer token |

## Rendered checks

These run against the real rendered UI on the touched screens or windows, at the supported
sizes and appearances.

- **Fail:** horizontal page scroll, clipped content, controls covered by other elements or
  unreachable by scrolling, overlapping text, more than one primary action, controls inside a
  window drag region, and console errors.
- **Report for a reviewer:** small text and targets, truncated and wrapped labels, text under
  other elements, glyphs used as icons, CSS uppercase, native `title` tooltips, frames and
  shadow roots that weren't inspected, the renderer, and an inventory of the controls in
  shared chrome.
- **Incomplete:** the expected state never appeared, or the window could not reach the
  requested size. An incomplete run is not a pass.

Failures block. Reports are leads that the reviewer judges in context.

Screenshots use the renderer people see. Run on hardware GPU when one is available, and say so
when the run fell back to software rendering. Canvas and WebGL content is invisible to these
checks; review it from screenshots.

## The ui-inspect script

When the UI renders in Chromium, as a web app or an Electron app, start from
[assets/ui-inspect/ui-inspect.ts](../assets/ui-inspect/ui-inspect.ts). Copy it into the
project's tooling folder and expose it as a script such as `ui:inspect`. It imports
`@playwright/test`, which these projects usually pin already; otherwise pin it. It runs with
Node's built-in TypeScript support through the project's runner, such as `vp exec node`.
Ignore the screenshot folder in git.

```sh
vp exec node tooling/ui-inspect.ts --url http://localhost:5173 --routes /,/settings --chrome header --ready main
vp exec node tooling/ui-inspect.ts --electron apps/desktop --window Scope --env APP_DATA_DIR={profile}/data --themes light,dark --zoom 1,2
```

| Option | Meaning |
| --- | --- |
| `--url`, `--routes` | A running web app and the paths to inspect |
| `--electron`, `--window` | A built Electron app entry and a title or URL fragment that picks one window. It launches with a temporary profile and without `ELECTRON_RUN_AS_NODE` |
| `--env KEY=VALUE` | Extra environment for an isolated launch; `{profile}` expands to the temporary profile directory |
| `--states <module>` | A module whose default export maps state names to `({ page, app, baseUrl }) => Promise<void>` steps that reach a screen. Replaces routes |
| `--ready <selector>` | A landmark that must be visible before inspection |
| `--sizes`, `--zoom`, `--themes` | Window sizes, Electron zoom factors, and `light`, `dark`, `light,dark` or `none` (for a single-appearance app). A window that can't reach a size is reported as incomplete |
| `--chrome`, `--primary`, `--ignore` | Selectors for shared chrome, the primary action, and embedded content that isn't the product's, such as an editor or authored HTML |
| `--screenshots`, `--blur`, `--hide` | Where to save screenshots, plus a blurred copy for the ladder test and a copy with the wordmark hidden |
| `--channel`, `--disable-gpu`, `--json` | An installed browser, software rendering, and machine-readable output |

Exit codes: 0 pass, 1 failures, 2 incomplete or a tool error.

Adapt it rather than wrapping it:

- **Use the project's isolated launch.** When the project has an Electron test fixture that
  sets data directories, credentials and ports, import `inspectPage`, `setElectronWindow` and
  `setElectronTheme` from the script and call them from that fixture instead of using
  `--electron`.
- **Reach the states that matter** with `--states`, using synthetic data, never the person's.
- **Tune the thresholds** to system.md with `--min-text` and `--min-target`.
- **Grow it from misses.** When review finds a mechanical failure the script passed, add the
  check and a fixture.

After changing the script, run its self-test from a project that has `@playwright/test`, and
`electron` for the Electron cases: `node selftest.ts --channel msedge --electron` from a copy of
the folder. The fixtures hold correct UI that must pass and planted defects that must fail.

A project without Node or Chromium writes the same failures and reports with its own tooling.
A UI that doesn't render in a browser engine, such as a native or game UI, keeps the rendered
rules as judgment rules and checks them in review from screenshots.

## Recording the checks

`system.md` has an **Enforced rules** table: each rule in one line and the command that
checks it. `index.md` lists the commands. `review.md` tells the reviewer to read their output
first and not recheck those rules by hand.
