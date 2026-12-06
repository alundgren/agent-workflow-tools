---
name: ui-design-system
description: Set up, adopt, follow or change a project's UI design guidance, a short set of docs under docs/design that says who each area is for, what the product looks like, what each screen shows and how UI changes are reviewed. Use when starting UI guidance for a new project, replacing scattered or generic UI guidance in an existing one, giving a dull or generic-looking app a distinct visual identity, or reviewing a UI change in a repo that has docs/design/README.md.
---

# UI design system

A project's UI guidance lives in a few short files under `docs/design/`. Each file has one
job and one point in the work where someone reads it. Rules a tool can measure live in the
tool, and the docs only name it. Product decisions belong to a person, and agents don't
rewrite them to match the code they just wrote.

| File | Job | Read when |
| --- | --- | --- |
| `docs/design/README.md` | The table of these files, the decision rule and where the checks live | Changing the guidance itself |
| `docs/design/journeys.md` | Personas, the primary persona of each area, what each area leaves out, anchor journeys | Before building: scoping and cutting |
| `docs/design/system.md` | Identity, principles, emphasis ladder, enforced and judgment rules, words | While building: components, styling, copy |
| `docs/design/areas/<area>.md` | One area's product decisions and what it leaves out, each with a reason | Changing that area |
| `docs/design/review.md` | The judgment a tool can't make, in a fixed order with a fixed report | After building, once per change |
| `AGENTS.md` | A task-to-file routing table and the decision rule | Always loaded |

Templates for each file are in [assets/templates](assets/templates). The reasons behind this
split, with sources, are in [references/rationale.md](references/rationale.md). Repositories
don't copy that rationale.

## Pick the mode

- **Set up:** the project has no UI guidance. Follow [Set up](#set-up).
- **Adopt:** the project has UI guidance in another shape, such as a long `ux.md`, a UI skill,
  rules in `AGENTS.md` or a visual design doc. Follow [references/adopt.md](references/adopt.md),
  then the identity and mechanize steps below.
- **Build:** `docs/design/README.md` exists and you are changing UI. Read the files the
  routing table in `AGENTS.md` names for your task, and nothing else.
- **Review:** follow the project's `docs/design/review.md` from a fresh context with no
  implementation history.
- **Change the guidance:** follow the rules in the project's `docs/design/README.md`.

## Set up

Work with the person. They own every product decision and the identity; you draft, show and
ask.

1. **Name the areas.** List the parts of the product a person works in, from the running app
   or the code. An area is a part with its own primary persona or its own set of decisions,
   usually a region of the window or a group of screens. Expect 3–10.
2. **Write journeys.md.** Ask who uses the product, what they know and don't know, and what
   they want. Give each area one primary persona and list what the area leaves out for them.
   Write one anchor journey per primary persona, each with the places people get stuck.
3. **Decide the identity.** Follow [references/identity.md](references/identity.md). This is
   the step that keeps the product from looking generic, so don't fill it in from defaults.
4. **Write system.md.** Identity, principles, the emphasis ladder, foundations as roles with
   token names, the controls table and the words. Keep values in the token files.
5. **Write one area file per area.** Record the decisions already visible in the product
   that the person confirms, with a one-line reason each, and what the area leaves out.
6. **Write review.md** from the template, naming the project's real commands.
7. **Mechanize.** Follow [references/mechanize.md](references/mechanize.md). Every rule a tool
   can measure gets a check, and system.md names the check instead of restating the rule. For a
   web or Electron UI, start the rendered checks from
   [assets/ui-inspect/ui-inspect.ts](assets/ui-inspect/ui-inspect.ts).
8. **Route AGENTS.md.** Add the routing table and the decision rule from
   [assets/templates/agents-section.md](assets/templates/agents-section.md). Remove any other
   UI guidance from AGENTS.md and from repo skills.

Land the docs in one change that the person approves as a whole. That approval is the
sign-off for every decision in it.

## Rules for the docs

- **No silent decision edits.** A change may not edit a decision in `journeys.md`,
  `areas/*.md` or the identity in `system.md` in the same change as the code it covers, unless
  the person explicitly approves it in that change. When code needs a decision changed, leave
  the doc, flag the conflict with what the code needs and why, and wait. Typos, broken links
  and wrong paths are not decisions.
- **One job per file.** A file starts with its Job, Read when and Does not hold block. Content
  that fits another file's job moves there. A new file needs a job no existing file has.
- **Measurable means tooled.** When a rule becomes measurable, add the check, delete the prose
  and name the check in system.md. When a check passes but a screenshot shows the failure,
  fix the check too.
- **Short enough to read in a few minutes.** A file that grows past that is holding something
  that belongs elsewhere or nowhere.
- **Current state only.** No migration notes, superseded options or progress. A decision
  carries its date and its reason, not its history.
- **Values live in code.** Colours, sizes and spacing live in the token files. Docs name the
  token and its role.
