# Design rationale: why this presentation format works

This note records the decisions and iteration lessons that produced the `plan-presentation` format (exemplified by [assets/example-irudd-text.html](../assets/example-irudd-text.html)). Use it to understand *why* the rules in `SKILL.md` exist so you don't accidentally regress into noisy agent defaults.

## 1. Why standalone widescreen HTML (Scope / browser) instead of inline chat or Markdown

We tried rendering the same architecture review inline inside a `728 px` chat widget first. Even after careful CSS tuning, a narrow chat frame forces bad compromises:

- Multi-column system diagrams shrink until labels drop to `9–10 px`.
- Side-by-side pseudocode wraps or triggers horizontal scrollbars.
- Five-column roadmaps crush into unreadable strips.
- You lose the full-screen focus that lets an architect inspect one diagram at a time.

Plain Markdown with Mermaid fixes none of this: Mermaid auto-layouts turn dense layered DAGs into spaghetti, and Markdown encourages walls of prose instead of structured visual contrast.

A **single self-contained widescreen HTML file** (`1220 px` centered stage, inline SVG + CSS + ~30 lines of vanilla JS) solves all of it:

- Publishes directly to Scope (`irudd-scope add`) or opens in any browser with zero server and zero external assets.
- Gives exact coordinate control over SVG boxes, spacing, and orthogonal routing.
- Supports both live stepping (`Slides` mode) and async reading / `Ctrl+F` (`Scroll All` mode).

## 2. The two failure modes agents default into (and the rules that kill them)

### Failure mode A: tiny grey-on-grey metadata

Left to default habits, agents decorate every slide with `9–11 px` muted grey subtitles, tracked uppercase eyebrows, and faint helper captions to make the layout look "designed."

In practice, tiny low-contrast text signals one thing to a reader: **"this is not important."** If it isn't important, it shouldn't be on the slide. If it *is* important, it must be full-contrast and effortless to read.

**Steering rule:** Set every surviving piece of text in full-contrast primary ink (`--ink`) at `>= 13 px` (SVG/code) and `>= 15 px` (body/tables). Delete every filler subtitle and footnote that doesn't pass that bar.

### Failure mode B: cramming onto one screen

Agents treat a slide like a monitoring dashboard, packing core contracts, concurrency pseudocode, sequence diagrams, and three KPI cards into a single view.

**Steering rule:** Treat slide count as free. When a slide tries to teach two things (e.g., *what the data contract is* and *how concurrent edits rebase*), split it into two spacious slides. Every slide should have one dominant visual artifact and generous whitespace around it.

## 3. Why "Paper on the bench" (`Paper` default + `Iron` toggle)

Most AI-generated HTML decks default to dark charcoal cards with faint 1 px grey borders, blurred glass panels, pill-badge overload, and glowing neon accents. That aesthetic has low figure-ground contrast and visually blends into dark editors and Scope's dark frame.

Warm off-white Paper (`#F4F1EA`) with solid white panels (`#FFFFFF`), deep Ink (`#141517`), crisp `1.5–2 px` borders, and `3–4 px` cut-sheet corners creates immediate separation — like laying a crisp architectural print onto a dark workshop bench.

Key color discipline:
- **Structure is neutral:** paper, white surface, warm stone (`#EAE5DA`), and deep ink carry 90% of the page.
- **Accents are strictly semantic:** four high-contrast oxide-like inks (blue, teal, amber, red) map directly to architectural layers, verdict tags (`CHOSEN`, `REJECTED`, `DEFERRED`), prior-art actions (`BORROW`, `DROP`, `AVOID`), and risk priority (`SPIKE FIRST`).
- **Dark mode (`Iron`) is one click away** via CSS custom properties, preserving the exact same contrast ratios (`#F2F0EA` bone ink on `#16181A` / `#1F2226` iron).

## 4. Why diagrams + pseudocode + strict tables beat narrative prose

When presenting to peer architects, narrative prose hides ambiguity and makes people hunt for coupling, tradeoffs, and failure modes. Each slide type is chosen to make a specific class of architectural claim falsifiable at a glance:

| Question an architect asks | Best visual form | Why prose fails |
| --- | --- | --- |
| What are the moving parts and trust/process boundaries? | **3-tier horizontal SVG topology** | Paragraphs hide which process owns state and what crosses IPC. |
| What is the actual data model? | **15–20 line frozen TypeScript interface** | Abstract nouns ("buffer abstraction") hide mutability and coordinate invariants. |
| What happens when two writers collide? | **10-line algorithm + 3-lane sequence diagram** | Prose handwaves ordering and rebase races. |
| Why didn't you pick the obvious alternative? | **Compact 4-row matrix with real measurements** | Bullet lists soften real tradeoffs instead of forcing side-by-side comparison. |
| What did you learn from existing systems? | **2×2 Prior Art cards with `BORROW` / `DROP`** | Signals intentional divergence rather than "not invented here." |
| Where could this fail? | **Impact × Uncertainty quadrant + numbered mitigations** | Distinguishes high-uncertainty unknowns ("spike first") from routine engineering risk. |
| Can modules be built in parallel without spaghetti? | **Strict layered DAG with orthogonal routing** | Forces every dependency arrow to be drawn explicitly — cycles become impossible to hide. |
| How do we avoid building a cathedral that never ships? | **Vertical slice rows, each with a measurable `EXIT GATE`** | Replaces vague "Phase 1/2/3" milestones with falsifiable go/no-go checks. |

## 5. Practical SVG and layout guardrails that matter in practice

During visual QA of the `irudd-text` presentation at `1280 px`, the screenshot pass caught concrete defects that code inspection missed:

1. **Right-edge text overflow in SVG boxes:** monospace strings like `exact viewport lines · cursors · folds · Electron capturePage PNG` looked fine in source but poked 12 px past the box border when rendered. **Fix:** keep SVG inner labels concise with generous padding and always verify via a real `1280 px` screenshot.
2. **Arrows crossing layer headers:** straight vertical lines between boxes across layers cut directly through layer title text. **Fix:** dedicate explicit horizontal whitespace channels between layer bands (e.g., `y = 138` and `y = 294`) and route orthogonal `<path>` elbows strictly through those channels, right-aligning lower layer titles away from incoming verticals.
3. **Quadrant bubble labels touching midlines:** circular nodes placed near the horizontal quadrant divider pushed their bottom labels onto the dashed axis. **Fix:** verify bubble + label height (`r + 24 px`) stays comfortably inside its quadrant.
4. **Windows shell UTF-8 encoding traps:** PowerShell 5.1's `Get-Content` / `Set-Content -Encoding utf8` can corrupt literal em-dashes or inject a UTF-8 BOM. **Fix:** use HTML entities (`&mdash;`, `&ndash;`, `&middot;`, `&rarr;`, `&mu;`) inside HTML/SVG and always write UTF-8 without BOM.

## 6. Why both `Slides` and `Scroll All` modes belong in every deck

People consume architecture reviews in two completely different ways:
- **Live walkthrough / critique:** wants one focused slide filling the screen with `←` / `→` / `1–8` keyboard stepping.
- **Async review / reference / printing:** wants a single vertical scroll (`Scroll All` / `A`) where `Ctrl+F` finds everything and diagrams can be compared side by side.

Implementing both with one CSS class (`body.all-mode`) and ~25 lines of JS avoids forcing the audience into one workflow.
