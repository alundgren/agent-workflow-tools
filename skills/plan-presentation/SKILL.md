---
name: plan-presentation
description: Build a widescreen, high-contrast HTML presentation for an architecture review, implementation or migration plan, RFC, tradeoff review, or technical report/postmortem, using inline SVG diagrams, concise pseudocode, decision tables, risk maps, and gated execution slices. Use when presenting a technical plan, design, or report that benefits from diagrams, structured comparisons, and step-through or linear reading.
---

# Plan & technical presentation

Author a clean HTML slides fragment and compile it with `scripts/build.mjs` into one
self-contained widescreen HTML file (`1220 px` stage, zero external dependencies). The shell
provides Paper/Iron themes, keyboard navigation, `Scroll All` linear mode, URL hash links,
and print styling.

## 1. Pick the delivery surface

Do **not** cram a presentation into a narrow inline chat iframe (~700 px wide). Presentations
need desktop width (`1220 px` stage):

1. **Scope (when installed and active):** publish via
   `irudd-scope add <file>.html --title "<Title>" --id <slug>` (or `update` on revisions).
2. **Standalone browser / desktop preview:** deliver the compiled single-file HTML (use the
   environment's full-width HTML preview if available, or hand back the absolute file path).

## 2. Choose the slide arc

Match the arc to what the reader needs to decide. See
[references/slide-arcs.md](references/slide-arcs.md) for full slide-by-slide blueprints:

- **Architecture / system design (6–8 slides):** Topology -> Core Contract -> Key Flow ->
  Options & Tradeoffs -> Prior Art (`BORROW`/`DROP`) -> Riskiest Parts -> Module DAG ->
  Execution Slices.
- **Implementation / migration plan (5–7 slides):** Target State & Delta -> Contracts &
  Invariants -> Cutover Sequence -> Options & Tradeoffs -> Risks & Rollback -> Rollout Slices.
- **Technical report / eval / postmortem (4–6 slides):** Executive Verdict -> Evidence &
  Timeline -> Mechanism / Root Cause -> Findings Breakdown -> Gaps & Caveats -> Next Actions.

Drop any slide that adds no decision value. **One visual focus per slide:** split dense topics
across two slides rather than shrinking text or packing five columns into one row.

## 3. Author the slides fragment

Write `<slug>.slides.html` (UTF-8 without BOM) with a metadata header and one
`<section class="slide" data-tab="Short Label">` per slide. Use
[assets/example-irudd-text.slides.html](assets/example-irudd-text.slides.html) as a working
reference.

```html
<!-- deck: title="System X — Architecture Review" brand="system-x" -->

<section class="slide" data-tab="Topology">
  <div class="slide-header">
    <h1><span class="slide-num">01</span>Headline Claim, Not a Generic Noun</h1>
    <span class="stack-tag">Key context &middot; Versions &middot; Scope</span>
  </div>
  <!-- One primary visual artifact + brief supporting cards -->
</section>
```

### Built-in primitives (provided by `assets/shell.html`)

| Class / element | Use |
| --- | --- |
| `.slide-header`, `.slide-num`, `.stack-tag` | Slide heading row (`32 px` bold) + right-aligned context chip |
| `.panel`, `.panel-strong` | White cut-sheet cards (`1.5 px` border / `2 px` primary focus border) |
| `.grid-2`, `.grid-3`, `.risk-layout` | 2-col, 3-col, and `1.05fr / 1fr` quadrant-plus-list grids (`.mt-20`, `.mt-24`, `.stack-12`, `.stack-16`) |
| `.metric-val` | Monospace headline number (`24 px`) inside a `.panel` |
| `.code-bar` + `<pre>` | File/role header bar + dark code block (`.kw`, `.ty`, `.fn`, `.cm`, `.st` spans) |
| `.table-wrap` + `<table>` | Crisp bordered comparison table (`<tr class="chosen">` highlights selected row) |
| `.tag` + `.tag-ok` / `.tag-bad` / `.tag-warn` / `.tag-info` | Semantic badges: teal (`CHOSEN`/`BORROW`), red (`REJECTED`/`DROP`/`SPIKE FIRST`), amber (`DEFERRED`/medium risk), blue (info/client) |
| `.card-top`, `.delta-row` | Prior-art / findings cards with aligned tag + description rows |
| `.risk-item`, `.risk-code` | Numbered risk/caveat rows (`R1`..`R6`) |
| `.slice` (`data-c="1..5"`), `.gate-box` | Vertical execution / action rows with a hard measurable `GATE:` box |
| `<svg class="diag" viewBox="0 0 1080 H" role="img" aria-label="...">` | Full-width diagrams (`1080 px` viewBox) or half-width quadrants (`540x420`) |

### Judgment rules (what the compiler cannot decide for you)

- **Delete filler instead of muting it.** If a subtitle, eyebrow, or footnote is not important
  enough to sit in full-contrast `--ink` at readable size, remove it.
- **Keep SVG text comfortably inside boxes:** write concise labels with generous margin so
  rendered text clears borders cleanly.
- **Route DAG arrows orthogonally through empty inter-layer channels:** never run connector
  lines across box text or layer titles.
- **Use semantic color strictly for meaning** (layers, verdicts, risk severity), never as
  decoration.
- **Prefer HTML entities** (`&mdash;`, `&ndash;`, `&middot;`, `&rarr;`, `&mu;`) for symbols so
  files survive Windows and POSIX shells cleanly.

## 4. Build and validate

```sh
node <this skill's folder>/scripts/build.mjs <slug>.slides.html <slug>.html
```

The script wraps your slides in [assets/shell.html](assets/shell.html), auto-generates topbar
tabs and counters, and fails on: UTF-8 BOM or mojibake, external CDN scripts/stylesheets,
`< 13 px` CSS or SVG text, faint grey/translucent text, glassmorphism/shadows/gradients,
`<pre>` lines that scroll at `1220 px` (`> 62` chars in multi-column grids, `> 92` full-width),
topbars likely to wrap, missing SVG `viewBox`/`aria-label`, and SVG labels estimated to
overflow their enclosing `<rect>`.

If you edit a standalone HTML deck directly, validate it with:

```sh
node <this skill's folder>/scripts/build.mjs --check <slug>.html
```

Write temporary `<slug>.slides.html` / `<slug>.html` files to a temporary directory unless the
person asks to keep them in the repo.

## 5. Mandatory visual check at `1280 px`

Static checks cannot see arrow collisions or visual crowding. Before publishing to Scope or
handing back the HTML file, render/screenshot the compiled deck at `1280 px` desktop width
using whatever browser or preview tool is available and verify:

1. No SVG arrows crossing labels or layer titles.
2. No text touching box borders or quadrant dividers.
3. Topbar tabs stay on a single line and no `<pre>` or table scrolls horizontally.
4. Both `Paper` and `Iron` themes stay crisp and balanced.

Fix any defect in `<slug>.slides.html`, rebuild, and re-verify before delivering. Mention the
deck controls once if the person has not used this format before (`←`/`→`/`1–9` to step,
`A` for `Scroll All` / `Ctrl+F` / print, `Iron`/`Paper` for dark mode).

Read [references/design-rationale.md](references/design-rationale.md) when evolving the format
or tuning the shell itself.
