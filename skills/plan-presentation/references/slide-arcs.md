# Slide arcs by document type

Pick the arc that matches what the reader needs to decide. Drop any slide that does not
change a decision, and split any slide that tries to teach two concepts. Most decks land
between **4 and 8 slides**.

## 1. Architecture & system design (6–8 slides)

Use for new systems, major refactors, RFCs, and technology choices. Reference example:
[assets/example-irudd-text.slides.html](../assets/example-irudd-text.slides.html).

| # | Slide | Visual artifact | Question answered |
| --- | --- | --- | --- |
| 01 | **Topology** | Full-width 3-tier SVG (`1080 px` viewBox) + 3 headline metrics | What are the moving parts and process/trust boundaries? |
| 02 | **Core Contract** | 15–25 line interface/schema `<pre>` + 2–3 invariant panels | What is frozen and who owns which state? |
| 03 | **Key Flow / Concurrency** | Tight algorithm `<pre>` + 3-lane SVG sequence diagram | How does the hardest runtime interaction actually work? |
| 04 | **Options & Tradeoffs** | 4-row table (`CHOSEN` / `REJECTED` / `DEFERRED`) + 3 axioms | What else was evaluated and why did it lose? |
| 05 | **Prior Art** | 2x2 grid with explicit `BORROW` vs `DROP` / `AVOID` rows | What lessons from existing systems are we keeping or cutting? |
| 06 | **Riskiest Parts** | Impact x Uncertainty SVG quadrant (`540x420`) + `R1`–`R6` mitigations | What unknowns must be spiked before building? |
| 07 | **Module DAG** | Layered SVG dependency graph with orthogonal channels | Which dependency directions are legal vs forbidden? |
| 08 | **Execution Plan** | Vertical `.slice` rows (`Slice 0`..`N`) with hard `GATE:` boxes | How does work land incrementally without speculative machinery? |

## 2. Implementation & migration plan (5–7 slides)

Use for database/API migrations, platform upgrades, deprecation rollouts, and multi-PR
feature plans.

| # | Slide | Visual artifact | Question answered |
| --- | --- | --- | --- |
| 01 | **Target State & Delta** | Before -> After SVG (`1080 px` viewBox) + 3 scope metrics | What changes, what stays untouched, and how big is the blast radius? |
| 02 | **Contracts & Invariants** | Old vs new schema/API `<pre>` + compatibility invariant panels | What must stay backward-compatible during dual-run? |
| 03 | **Cutover Sequence** | Multi-step SVG flow (dual-write, backfill, read flip, cleanup) | In what exact order do state and traffic move safely? |
| 04 | **Options & Tradeoffs** | Comparison table (`CHOSEN` / `REJECTED` / `DEFERRED`) | Why this migration strategy over big-bang or an alternative? |
| 05 | **Risks & Rollback** | Quadrant or numbered `.risk-item` list + explicit rollback triggers | What breaks first and how do we revert without data loss? |
| 06 | **Rollout Slices** | `.slice` rows per stage with measurable `GATE:` / soak criteria | What proves stage N is safe before starting stage N+1? |

## 3. Technical report, eval, or postmortem (4–6 slides)

Use for benchmark results, research findings, architecture audits, and incident postmortems.

| # | Slide | Visual artifact | Question answered |
| --- | --- | --- | --- |
| 01 | **Executive Verdict** | Strong summary panel + 3 `.metric-val` cards + scope tag | What is the bottom line and what numbers back it up? |
| 02 | **Evidence & Timeline** | Horizontal SVG timeline or measured comparison table | What happened (or what did we measure) and under what conditions? |
| 03 | **Mechanism / Root Cause** | Causal SVG diagram + concise code/log excerpt (`<pre>`) | Why did this happen or why does approach A beat approach B? |
| 04 | **Findings Breakdown** | Structured table or 2x2 `.delta-row` cards (`KEEP` / `FIX` / `CUT`) | Where are the concrete wins, regressions, or anomalies? |
| 05 | **Gaps & Caveats** | Numbered `.risk-item` list of threats to validity / unknowns | What was not tested, or what could still invalidate this? |
| 06 | **Next Actions** | `.slice` rows with owner/priority tag, work bullets, and `GATE:` | What concrete changes follow and how do we verify them? |
