---
name: plan-presentation
description: Author a widescreen, low-noise / high-signal HTML architecture or plan presentation for a technical audience, using crisp inline SVG diagrams, minimal pseudocode, decision tables, risk maps, and vertical execution slices. Publish to Scope when available or deliver as a standalone self-contained HTML file. Use when presenting a proposed architecture, RFC, tradeoff review, system design, or incremental implementation plan.
---

# Plan & architecture presentation

> **Draft skill.** Built from a real architecture review ([assets/example-irudd-text.html](assets/example-irudd-text.html)) and documented with the reasoning behind the format in [references/design-rationale.md](references/design-rationale.md).

Create a single self-contained HTML presentation aimed at senior engineers or architects who want to evaluate a design fast. Prefer diagrams, interfaces, tables, and concrete gates over prose.

## 1. Pick the delivery surface first

Do **not** cram an architecture presentation into a narrow inline chat iframe (~700 px wide). Presentations need desktop breathing room (`1220 px` stage).

1. **Scope (preferred when installed):** publish via `irudd-scope add <file>.html --title "<Title>" --id <slug>` (or `update` on later revisions).
2. **Standalone browser file:** write a single HTML file with inline CSS, SVG, and JS (zero external CDN scripts or fonts) and give the person the absolute path.

## 2. Visual and typographic rules

Follow these strictly. They exist to prevent the two most common agent presentation failures: tiny low-contrast metadata and dashboard cramming.

- **No tiny grey-on-grey text.** If a word earns space on a slide, set it in full-contrast primary ink (`#141517` on Paper `#F4F1EA` / `#FFFFFF`, or `#F2F0EA` on Iron `#16181A` / `#1F2226`) at readable size:
  - Body, tables, lists: `15–16 px`
  - Code blocks and SVG diagram labels: `13–15 px`
  - Slide titles: `30–34 px` bold
  - If a subtitle, caption, or footnote isn't important enough to be full-contrast and readable, **delete it**.
- **One visual focus per slide — never cram.** You have unlimited slides. Split dense topics across two slides (for example, `Core Contract` on Slide 2 and `Concurrency / Sync` on Slide 3) instead of shrinking fonts or squeezing five narrow columns into one row.
- **Restrained editorial aesthetic.** Warm Paper (`#F4F1EA`) + crisp Ink (`#141517`) default with a working `Iron` dark toggle (`#16181A` / `#F2F0EA`). Cut-sheet `3–4 px` corners and solid `1.5–2 px` borders. No glassmorphism, ambient shadows, glowing borders, gradients, or tiny uppercase tracked eyebrows.
- **Disciplined semantic accents.** Use four high-contrast technical ink colors strictly for meaning (layers, outcomes, risk severity) — never as decoration:
  - Blue (`#1B4FD8` / `#7FB0FF`): primary/client layer or info tag
  - Teal (`#0F6B5E` / `#5EEAD4`): authority/core layer or `CHOSEN` / `BORROW`
  - Amber (`#9A4A07` / `#FBBF24`): secondary/agent layer or `DEFERRED` / medium risk
  - Red (`#B42318` / `#F87171`): `REJECTED` / `DROP` / `SPIKE FIRST`

## 3. Recommended slide arc

Adapt the slide count to the subject (usually 6–8 slides). Drop any slide that adds no real decision value.

| # | Slide | Visual artifact | Goal |
| --- | --- | --- | --- |
| 01 | **Topology** | Full-width 3-tier SVG (`1080 px` viewBox) + 3 key metrics | Orient an architect in 10 seconds |
| 02 | **Core Contract** | Clean interface/schema pseudocode + 2–3 invariant cards | Show what is frozen and who owns what |
| 03 | **Key Flow / Concurrency** | Tight algorithm pseudocode + 3-lane SVG sequence diagram | Prove the hardest runtime interaction |
| 04 | **Options & Tradeoffs** | 4-row decision table (`CHOSEN` / `REJECTED` / `DEFERRED`) + 3 axioms | Show what else was evaluated and why it lost |
| 05 | **Prior Art** | 2×2 grid of comparable systems with explicit `BORROW` vs `DROP` rows | Ground choices in industry lessons |
| 06 | **Riskiest Parts** | Impact × Uncertainty SVG quadrant + numbered containment list (`R1`–`R6`) | Surface unknowns honestly and show what spikes first |
| 07 | **Module DAG** | Layered SVG dependency graph with orthogonal connectors | Make boundaries and allowed dependency direction falsifiable |
| 08 | **Execution Plan** | Vertical slice rows (`Slice 0`..`N`), each with a hard `EXIT GATE` | Show how work lands incrementally without speculative machinery |

## 4. Diagram and code hygiene

- **Size SVGs to the full stage:** use `viewBox="0 0 1080 <height>"` for full-width diagrams and `viewBox="0 0 540 420"` for half-width quadrants.
- **Leave generous inner box padding:** keep SVG strings concise so every label clears its box border by at least `24 px`.
- **Never cross arrows over text:** route cross-layer DAG edges orthogonally through dedicated horizontal channels between layer bands.
- **Keep code blocks narrow enough to avoid horizontal scrolling** at `1220 px` stage width (`<= 58` characters per line in 2-column grids, `<= 90` in full-width blocks).
- **Use HTML entities (`&mdash;`, `&ndash;`, `&middot;`, `&rarr;`, `&mu;`)** or write files strictly as UTF-8 without BOM so symbols never corrupt across shells or editors.

## 5. Required interactive shell

Include a lightweight sticky top bar (~30 lines of vanilla JS, zero dependencies):

- Slide counter (`01 / 08`) and direct clickable tabs for every slide.
- `←` / `→` buttons and keyboard shortcuts (`ArrowLeft`, `ArrowRight`, `Space`, `1`–`9`).
- **`Scroll All` (`A`) toggle** that expands all slides vertically with dividers for linear reading, `Ctrl+F` search, and printing.
- **`Iron` / `Paper` theme toggle** switching `[data-theme]` CSS variables cleanly.

Use [assets/example-irudd-text.html](assets/example-irudd-text.html) as the structural and CSS starting point.

## 6. Mandatory visual check before publishing

Before publishing to Scope or handing back the HTML file, render a screenshot of the deck at desktop width (`1280 px`) using whatever preview or browser tool is available and inspect it for:

1. SVG text touching or overflowing box edges.
2. Arrows crossing labels.
3. Top bar or nav wrapping awkwardly onto two lines.
4. Any low-contrast or undersized text (`< 13 px`).
5. Horizontal scrollbars inside code blocks or tables at `1280 px`.

Fix every defect before publishing.

## 7. Further reading

Read [references/design-rationale.md](references/design-rationale.md) when adapting the format to new kinds of plans or tuning the skill itself.
