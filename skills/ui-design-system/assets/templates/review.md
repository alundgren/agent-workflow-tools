# UI review

> - **Job:** The judgment a tool can't make: what to remove, whether the screen fits its primary persona and identity, and whether the change broke a decision.
> - **Read when:** Once per change that touches UI, run by a reviewer with no implementation history.
> - **Does not hold:** Mechanical rules. Tools check those ([system.md](./system.md#enforced-rules)).

Inputs: the diff, the primary persona of each touched area in [journeys.md](./journeys.md),
and the touched [area files](./areas/).

## 1. Read the tool output

Don't recheck by hand what a tool checks. Confirm these ran, or list them under Not checked:

- `{lint command}`
- `{affected tests command}`
- `{rendered check command}` on the touched screens at {supported sizes}

A rendered check failure is a blocker unless the tool is wrong, in which case report the tool
bug too. Reported observations are leads: report only the ones that hurt the person.

## 2. Walk the journey

1. Pick the anchor journey that covers the touched area, or write the 3–5 steps its primary
   persona would take.
2. Walk it with keyboard and mouse at {sizes}, in {appearances}, in {how to run the app
   isolated from the person's own windows}.
3. Check the states the change can produce: loading, empty, failed, content and a long or
   unusual value.
4. Open each overlay the change adds: focus moves in, Escape closes the top layer and focus
   returns to the trigger.
5. Take screenshots of what you check. A step you couldn't run goes under Not checked, never
   counted as a pass.

## 3. Judge

**Identity and hierarchy**
- With the wordmark hidden, does the screen still look like {Product}? Name any part that has
  fallen back to a framework default.
- Blur a screenshot by 8–12 px. Does it read in ladder order: {subject, if any}, the primary
  action, the current location, then the rest?
- Is there more than one rung 1 element, or a rare action drawn louder than everyday ones?

**Subtraction**
- What could be removed because the primary persona doesn't need it? Look hardest at what the
  change added.
- Is the main job at the top, with settings and status after it or elsewhere?

**Decisions**
- Did the change edit a decision in `journeys.md`, `areas/*.md` or the identity without
  approval in the change? Blocker.
- Does the code contradict a decision the change left alone? Blocker.

**Words and states**
- Any internal names, IDs, enum keys or raw data on screen?
- Any dead end, or a state that names a problem without offering the way forward?
- Do labels follow the [words](./system.md#words) table?

## Report

- **Blocker:** a check failure, a broken decision, an unapproved decision edit, a generic or
  off-identity screen, a dead end, a failed load shown as empty, or internal names on screen.
- **Suggestion:** a concrete improvement to hierarchy, identity or subtraction worth doing in
  the same pass.
- **LGTM** when there are none.

Each finding gives where (screen, state, size, `file:line` when known), evidence (screenshot or
check output), why it hurts the primary persona, and the smallest fix. One defect on several
screens is one finding.

End with **Worth keeping** (what works and must not regress) and **Not checked** (what you
couldn't run, and why). Fix the findings in one pass, rerun the affected checks, and stop.
