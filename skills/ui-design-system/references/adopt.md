# Adopting the structure in a project with existing guidance

The existing guidance is replaced, not wrapped. At the end, `docs/design/` and the AGENTS.md
routing section are the only UI guidance in the repository.

## 1. Inventory

List every place UI guidance lives, with its size:

- `AGENTS.md` and `CLAUDE.md` files at every level
- repo skills such as `.agents/skills/*`, `.claude/skills/*` and similar folders
- UX, design, style and visual docs, wherever they sit
- comments and README files next to tokens or components
- references to house or personal UI skills that the repo tells agents to load

## 2. Classify every statement

| Kind | Where it goes |
| --- | --- |
| Who the product or an area is for, and what it leaves out | `journeys.md` |
| A decision about what one area shows or how it behaves | `areas/<area>.md`, with a one-line reason |
| A principle that helps turn something down | `system.md` principles |
| Identity, emphasis, depth, type and colour roles | `system.md`, decided again with the person (step 4) |
| A token value or a component's dimensions | Stays in the token or component file. Delete the prose |
| A rule a tool can measure | A check (see [mechanize.md](mechanize.md)). Delete the prose |
| A restatement of what the code does | Delete |
| History, migration notes, superseded options, progress | Delete |
| How to run, test or verify the app | The project's development docs, referenced from `review.md` |

Statements about behaviour are usually most of an old `ux.md`. Group them by area, keep the
ones the person confirms are still decisions, and cut the ones that only describe the current
code. A list of every interaction detail is not a set of decisions.

## 3. Draft the new files

Fill the templates. Carry over the confirmed decisions with their reasons. Where a reason is
missing, ask the person or mark the decision for them to confirm before the change lands.

## 4. Decide the identity again

Don't migrate the old visual design as the identity. If the project is here because it looks
generic, its recorded visual choices are part of the cause. Run
[identity.md](identity.md) with the person, and record any old choice they keep, such as
following the system appearance, as a decision with its reason.

## 5. Remove the old guidance

In the same change, delete the old docs and repo UI skills, remove UI rules from every
AGENTS.md, and replace pointers to house UI skills with the routing section. Leave
application behaviour untouched. The visual redesign the new identity calls for is its own
change.

## 6. Land it

The person reviews and approves the whole set. Their approval is the sign-off for every
decision in it.
