# UI review

> - **Job:** The judgment a tool can't make: what to remove, whether the screen fits its primary persona and identity, and whether the change broke a decision.
> - **Read when:** Once per change that touches UI, by a reviewer with no implementation history: a subagent, a new session or a person.
> - **Does not hold:** Mechanical rules. Tools check those ([system.md](./system.md#enforced-rules)).

Inputs: the diff; [system.md](./system.md) for the identity, ladder, standing decisions,
judgment rules and words; the primary persona of each touched area in
[journeys.md](./journeys.md); and the touched [area files](./areas/).

Judge what the change touches and introduces. A screen it didn't touch that still differs from
the identity is not this change's finding; list it under Pre-existing.

## 1. Read the tool output

Don't recheck by hand what a tool checks. Confirm these ran, or list them under Not checked:

- `{lint command}`
- `{affected tests command}`
- `{rendered check command}` on the touched screens at {sizes, zoom and appearances}

A rendered failure is a blocker unless the tool is wrong, in which case report the tool bug
too. An incomplete rendered run is not a pass. Observations are leads: report only the ones
that hurt the person. Compare the chrome inventory with the approved list in {area file}.

## 2. Walk the journey

1. Start {the isolated instance: its own data directory and synthetic data, never the person's
   running app or data}.
2. Pick the anchor journey that covers the touched area, or write the 3–5 steps its primary
   persona would take.
3. Walk it with keyboard and mouse at {supported sizes, zoom and appearances — omit any left
   out in Standing decisions}.
4. Check the states the change can produce: loading, empty, failed, content and a long or
   unusual value.
5. Open each dialog, menu, context menu and native dialog the change adds or changes. Focus
   moves in, Escape closes the top layer, and focus returns to the trigger. Read native menu
   labels and shortcuts from their source when a screenshot can't show them.
6. **Watch it move.** Operate each control the change touches: press and release, toggle, drop
   or slide. Move the pointer on and off it and verify nothing else changes size or position.
   Repeat with reduced motion requested.
7. Take screenshots of what you check, on the renderer people use. A step you couldn't run
   goes under Not checked, never counted as a pass.

## 3. Judge

**Identity and hierarchy**
- With the wordmark hidden, does each touched screen still look like the
  [Reference](./system.md#identity)? Name any part that has fallen back to a framework default
  or an LLM UI habit (tracked uppercase eyebrow labels, coloured edge stripes on cards,
  generic card grids, unrequested fade-ins).
- Blurred by 8–12 px, does it read in ladder order? In greyscale, do the primary action,
  current location and selection stay distinct?
- Is there more than one rung 1 element, or a rare action drawn louder than everyday ones?
- Does any texture, grain or decoration overpower the content at 1:1 scale?

**Signals**
- Check each new or changed component against the [Signals](./system.md#signals) table: does
  every state use the table's colour, glyph, form and place, and does anything reuse a signal
  colour or form for a second meaning? Blocker if not.

**Motion and cost**
- Does each moving part have a cause and mass, with nothing moving while idle?
- Does anything change size or position on hover, focus or selection, or appear on hover
  without a reserved place? Blocker.
- Does the change stay within the [Cost](./system.md#cost) budget?

**Subtraction**
- What could be removed because the primary persona doesn't need it? Look hardest at what the
  change added.
- Is the main job at the top, with settings and status after it or elsewhere?

**Decisions**
- Did the change add or edit a decision, or change a token the identity names, without the
  owner's approval in the change? Blocker.
- Does the code contradict a decision the change left alone, or a judgment rule? Blocker.

**Words**
- Do labels follow the [words](./system.md#words)?

## Report

- **Blocker:** a check failure, a broken decision or judgment rule, an unapproved decision
  edit, an off-identity or generic surface the change introduced, a dead end, a failed load
  shown as empty, or internal names on screen.
- **Suggestion:** a concrete improvement to hierarchy, identity or subtraction worth doing in
  the same pass.
- **Pre-existing:** problems on touched screens that the change didn't cause.

Each finding gives where (screen, state, size, `file:line` when known), evidence (screenshot or
check output), why it hurts the primary persona, and the smallest fix. One defect on several
screens is one finding.

End with **Worth keeping** (what works and must not regress) and **Not checked** (what you
couldn't run, and why). The verdict is **Changes needed** when there is a blocker,
**Incomplete** when a required check, window or journey couldn't run, and **LGTM** otherwise.

The reviewer reports and stops. The author fixes the findings in one pass, reruns the affected
checks, and stops.
