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

## Recording the checks

`system.md` has an **Enforced rules** table: each rule in one line and the command that
checks it. `README.md` lists the commands. `review.md` tells the reviewer to read their
output first and not recheck those rules by hand.
