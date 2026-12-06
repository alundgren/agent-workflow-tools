# Moving measurable rules into tools

A rule that a tool can measure is checked by the tool every time. Prose for the same rule is
read some of the time and applied unevenly. The `audit-agent-guidance` skill covers the same
move for agent guidance in general.

Use the project's own lint and test setup. Add a check only where it earns its run time, and
keep fast checks in the usual edit loop.

## Source checks

These read the code and run with the normal lint:

| Rule | Typical check |
| --- | --- |
| Colours come from tokens | A lint that rejects colour literals outside the token files |
| Controls come from the shared component set | A lint that rejects bare native controls or hand-rolled widget roles outside the component folder |
| Stacking uses the layer scale | A lint or test that every `z-index` is one of the layer tokens |
| Shadows, radii and fonts come from tokens | A lint on the matching properties |
| Every token pair meets contrast | A test that computes contrast for the declared text and surface pairs in each theme |

## Rendered checks

These run against the real rendered app and catch what source checks can't. Run them once per
UI change on the touched screens at the supported sizes.

- **Fail the run:** horizontal page scroll, clipped content, controls covered by other
  elements, overlapping text, console errors.
- **Report for a reviewer:** text below the minimum size, targets below the minimum size, text
  that wraps where it shouldn't, native `title` tooltips, glyphs used as icons, and an
  inventory of what sits in global chrome.

Failures block. Reports are leads that the reviewer judges in context.

### A starting point

When the project runs on Node and its UI renders in Chromium, as a web app or an Electron app,
start from [assets/ui-inspect/ui-inspect.ts](../assets/ui-inspect/ui-inspect.ts). Copy it into
the project's tooling folder, add `playwright` as a pinned dev dependency, and expose it as a
script such as `ui:inspect`. It runs with Node's built-in TypeScript support.

```sh
node tooling/ui-inspect.ts --url http://localhost:5173 --routes /,/settings --chrome header --screenshots .ui-inspect
node tooling/ui-inspect.ts --electron apps/desktop --themes light,dark --json
```

| Option | Meaning |
| --- | --- |
| `--url` and `--routes` | A running web app and the paths to inspect |
| `--electron` | The Electron app entry passed to `electron`, inspected through its first window |
| `--sizes` | Window sizes, default `1280x800,640x400,375x812` |
| `--themes` | `light`, `dark` or both, set through the page media or Electron's `nativeTheme` |
| `--chrome` | A selector for shared chrome; the report lists every control inside it |
| `--channel` | An installed browser such as `chrome` or `msedge` instead of Playwright's download |
| `--screenshots`, `--json` | Where to save screenshots, and machine-readable output |

It exits non-zero when any failure is found. Adapt it rather than wrapping it:

- **Reach the screens that matter.** Electron apps and single-page apps usually need steps to
  reach a state: seeded fixture data, a dev-only route, or clicks through the real UI. Add
  them to the script with synthetic data, never the person's own.
- **Tune the thresholds** to system.md: minimum text and target sizes are options.
- **Grow it from misses.** When review finds a mechanical failure the script passed, add the
  check to the script.

A project without Node or Chromium writes the same failures and reports with its own test
tooling. A project whose UI does not render in a browser engine, such as a native or game UI,
keeps the rendered rules as judgment rules and checks them in review from screenshots.

## Recording the checks

`system.md` has an **Enforced rules** table: each rule in one line and the command that
checks it. `README.md` lists the commands. `review.md` tells the reviewer to read their
output first and not recheck those rules by hand.
