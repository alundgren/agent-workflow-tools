# Design rationale: why this presentation format works

This note records the decisions and iteration lessons behind `plan-presentation` (exemplified
by [assets/example-irudd-text.slides.html](../assets/example-irudd-text.slides.html)). Use it
when adapting the format to new kinds of plans or updating the shell itself.

## 1. Why standalone widescreen HTML instead of inline chat or Markdown

Rendering an architecture review inline inside a `728 px` chat widget forces bad compromises:

- Multi-column system diagrams shrink until labels drop to `9–10 px`.
- Side-by-side pseudocode wraps or triggers horizontal scrollbars.
- Multi-column roadmaps crush into unreadable strips.
- Readers lose full-screen focus for inspecting one diagram at a time.

Plain Markdown with Mermaid fixes none of this: Mermaid auto-layouts turn dense layered DAGs
into tangled lines, and Markdown encourages walls of prose instead of structured visual
contrast.

A **single self-contained widescreen HTML file** (`1220 px` centered stage, inline SVG + CSS +
lightweight vanilla JS) solves all of it:

- Publishes directly to Scope (`irudd-scope add`) or opens in any browser with zero server and
  zero external assets.
- Gives exact coordinate control over SVG boxes, spacing, and orthogonal routing.
- Supports live stepping (`Slides` mode), async reading / `Ctrl+F` (`Scroll All` mode), direct
  slide links (`#1`..`#N`, `#all`), and clean `@media print` output.

## 2. Why split slides from shell + static validation

Having an agent copy-paste ~300 lines of CSS/JS boilerplate from an example file on every run
causes quiet drift (broken keyboard shortcuts, mismatched tab counts, missing print CSS,
unintended shadows or low-contrast colors). Conversely, forcing bespoke diagrams into a rigid
JSON schema kills layout expressiveness.

Splitting the skill into a **canonical shell** (`assets/shell.html`), a **slides fragment**
(`<slug>.slides.html`), and a **zero-dependency Node compiler/validator** (`scripts/build.mjs`)
keeps full HTML/SVG expressiveness while mechanizing the failure modes a tool can catch:

- Encoding / Windows PowerShell mojibake and UTF-8 BOMs
- External CDN script/font leaks
- Undersized `< 13 px` CSS or SVG text
- Mid-grey or translucent text and forbidden shadows/glassmorphism/gradients
- `<pre>` lines wide enough to cause horizontal scrollbars at `1220 px`
- Topbar tab overflow and SVG text-in-rect overflow heuristics

Visual judgment that static checks cannot replace (orthogonal arrow routing, visual balance,
actual font metrics) stays in the mandatory `1280 px` rendered inspection.

## 3. The two failure modes agents default into

### Failure mode A: tiny grey-on-grey metadata

Left to default habits, agents decorate every slide with `9–11 px` muted grey subtitles,
tracked uppercase eyebrows, and faint helper captions to make a layout look "designed." Tiny
low-contrast text signals one thing to a reader: **"this is not important."** If it is not
important, delete it. If it *is* important, set it in full-contrast `--ink` at `>= 13 px`
(SVG/code) and `>= 15 px` (body/tables).

### Failure mode B: cramming onto one screen

Agents treat a slide like a monitoring dashboard, packing contracts, pseudocode, sequence
diagrams, and KPI cards into one screen. Slide count is free: when a slide tries to teach two
things (e.g., *what the data contract is* and *how concurrent edits rebase*), split it into two
spacious slides with one dominant visual artifact each.

## 4. Why "Paper on the bench" (`Paper` default + `Iron` toggle)

Default dark-card decks with faint `1 px` borders, blurred panels, and neon accents have weak
figure-ground contrast and visually blend into dark editors and Scope's dark frame.

Warm off-white Paper (`#F4F1EA`) with solid white panels (`#FFFFFF`), deep Ink (`#141517`),
crisp `1.5–2 px` borders, and `3–4 px` cut-sheet corners creates immediate separation — like
laying an architectural print onto a dark bench — without leaning on decorative editorial
clichés (no serif-plus-`//` eyebrows, no shadows).

- **Structure is neutral:** paper, white surface, warm stone (`#EAE5DA`), and deep ink carry
  90% of the page.
- **Accents are strictly semantic:** four high-contrast inks (blue, teal, amber, red) map to
  layers, verdicts (`CHOSEN`, `REJECTED`, `DEFERRED`), prior-art actions (`BORROW`, `DROP`,
  `AVOID`), and risk priority (`SPIKE FIRST`).
- **Dark mode (`Iron`) is one click away** via CSS custom properties (`#F2F0EA` on
  `#16181A` / `#1F2226`), and `@media print` always prints cleanly on white paper.

## 5. Why diagrams + pseudocode + strict tables beat prose

Narrative prose hides ambiguity and makes technical readers hunt for coupling, tradeoffs, and
failure modes. Each slide artifact makes one class of claim falsifiable at a glance:

| Question a technical reader asks | Visual form | Why prose fails |
| --- | --- | --- |
| What are the moving parts and boundaries? | **3-tier horizontal SVG topology** | Paragraphs hide state ownership and IPC boundaries. |
| What is the actual data/API contract? | **15–25 line frozen interface** | Abstract nouns hide mutability and coordinate invariants. |
| What happens when writers or stages collide? | **Tight algorithm + 3-lane sequence SVG** | Prose handwaves ordering, cutover, and rebase races. |
| Why not the obvious alternative? | **Compact 4-row matrix with measurements** | Bullet lists soften tradeoffs instead of forcing side-by-side verdicts. |
| What did we learn from prior systems? | **2x2 cards with `BORROW` / `DROP`** | Signals intentional divergence rather than "not invented here." |
| Where could this fail? | **Impact x Uncertainty quadrant + mitigations** | Separates high-uncertainty unknowns ("spike first") from routine risk. |
| Can modules land cleanly without spaghetti? | **Layered DAG with orthogonal routing** | Forces every dependency arrow to be drawn — cycles cannot hide. |
| How does this ship without stalling? | **Vertical slices with hard `GATE:` boxes** | Replaces vague phases with falsifiable go/no-go checks. |

## 6. Practical SVG and layout guardrails caught in visual QA

During `1280 px` visual QA of the `irudd-text` deck, screenshot inspection caught defects that
source reading missed:

1. **Right-edge text overflow in SVG boxes:** monospace strings like
   `exact viewport lines · cursors · folds · Electron capturePage PNG` looked fine in source
   but poked past the box border when rendered. Keep labels concise (and now `scripts/build.mjs`
   estimates box clearance statically too).
2. **Arrows crossing layer headers:** straight vertical lines between layers cut through layer
   titles. Dedicate explicit horizontal channels between layer bands (e.g., `y = 138` and
   `y = 294`), route orthogonal `<path>` elbows strictly through those channels, and align
   lower layer titles away from incoming verticals.
3. **Quadrant bubble labels touching midlines:** nodes placed near the horizontal quadrant
   divider pushed bottom labels onto the dashed axis. Leave `r + 24 px` clearance inside each
   quadrant.
4. **Windows shell UTF-8 encoding traps:** PowerShell 5.1's `Get-Content` /
   `Set-Content -Encoding utf8` can corrupt literal em-dashes or inject a UTF-8 BOM. Use HTML
   entities (`&mdash;`, `&ndash;`, `&middot;`, `&rarr;`, `&mu;`) and let `scripts/build.mjs`
   write UTF-8 without BOM.
