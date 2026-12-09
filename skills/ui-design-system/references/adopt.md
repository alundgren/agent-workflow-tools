# Adopting the structure in a project with existing guidance

Adoption is set-up with the existing guidance as input. The existing guidance is replaced, not
wrapped: at the end, `docs/design/` and the AGENTS.md routing section are the only UI guidance
in the repository, and every settled behaviour has a home.

Follow the steps in SKILL.md with these additions.

## Before step 1: inventory

List every place UI guidance lives, with its size:

- `AGENTS.md` and `CLAUDE.md` files at every level
- repo skills such as `.agents/skills/*` and `.claude/skills/*`
- UX, design, style and visual docs, wherever they sit
- the README and other docs that link to them
- references to house or personal UI skills that the repo tells agents to load

Also read the token files, the shared components and the test fixtures. They show what the
product already is and how to launch it in isolation.

## Before step 2: sort every statement

For a large existing document (hundreds of lines), work section by section instead of sorting
the whole file in one pass: map each section to one area, group routine restatements and
test-covered defaults by category, and list individually only the statements that carry a
decision, limit, refusal or precedence.

| Kind | Where it goes |
| --- | --- |
| Who the product or an area is for, and what it leaves out | `journeys.md`. Confirm personas with the owner; old docs rarely have them |
| Behaviour someone chose: a limit, a default, a refusal, an order of precedence, or anything an obvious implementation would get wrong | `areas/<area>.md`, with a one-line reason |
| Behaviour a test already pins | The test. Delete the prose |
| Other behaviour reference that is useful to people | Ask the owner: product documentation outside `docs/design/` that no UI task routes to, or delete |
| Security, storage, lifecycle or platform contracts | The project's architecture or storage docs, or a test. Never deleted silently |
| A principle that helps turn something down | `system.md` principles |
| Identity, emphasis, depth, type and colour roles | `system.md`, decided again in step 3 |
| A token role or shared component | `system.md` token and component tables. Values stay in code |
| A rule a tool can measure | A check (step 7). The prose goes once the check runs green |
| A restatement of what the code does, history, migration notes, progress | Delete |

## Before step 5: the disposition list

Give the owner a list before drafting the area files (or put it in the PR/branch summary in
Draft mode when the owner is away). For each old section, give how many statements are kept,
moved, tooled and deleted, and quote every deleted or moved statement that states a number, a
limit, a refusal or a precedence. The owner approves the deletions, not only the new files. Keep
the list in the change description, not in the repository.

For decisions carried over from existing docs, date them with the adoption date and note
`(carried over)` (or keep the original decision date when the old doc recorded one).

## Step 3 in adoption: decide the identity again

Don't migrate the old visual design as the identity. If the project is here because it looks
generic, its recorded visual choices are part of the cause. Run
[identity.md](identity.md) with the owner. Record any old choice they keep, such as following
the system appearance, as a standing decision with its reason.

The decided identity lands with the change that implements it in the token files, fonts and
shared components. Plan the adoption as either one change that includes that work, or a docs
change whose system.md describes the current tokens followed promptly by the identity change.
Either way, the docs describe what is shipped. Screens catch up afterwards; review judges the
screens a change touches.

## Step 8 in adoption: remove the old guidance

In the same change:

- delete the old UI docs and repo UI skills
- remove UI rules and pointers to old UI docs from every AGENTS.md, keeping their non-UI
  engineering and ownership rules
- update every inbound link found in the inventory, including the README
- replace pointers to house UI skills with the routing section

Leave application behaviour untouched.
