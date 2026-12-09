---
name: ui-design-system
description: Set up, adopt or change a project's UI design guidance, a short set of docs under docs/design that says who each area is for, what the product looks like, what each screen shows and how UI changes are reviewed, plus a rendered UI check for web and Electron apps. Use when starting UI guidance for a new project, replacing scattered or generic UI guidance in an existing one, giving a dull or generic-looking app a distinct visual identity, or changing the guidance itself. A repo that already has docs/design/index.md routes everyday UI work and review from its AGENTS.md without this skill.
---

# UI design system

A project's UI guidance lives in a few short files under `docs/design/`. Each file has one
job and one point in the work where someone reads it. Rules a tool can measure live in the
tool, and the docs only name it. Product decisions belong to the owner, and agents don't
rewrite them to match the code they just wrote.

| File | Job | Read when |
| --- | --- | --- |
| `docs/design/index.md` | The table of these files, the decision rule and the checks | Changing the guidance itself |
| `docs/design/journeys.md` | Personas, the primary persona of each area, what each area leaves out, anchor journeys | Before building: scoping and cutting |
| `docs/design/system.md` | Identity, emphasis ladder, principles, tokens and components, standing decisions, rules, words | While building and reviewing |
| `docs/design/areas/<area>.md` | One area's product decisions and what it leaves out, each with a reason | Changing that area |
| `docs/design/review.md` | The judgment a tool can't make, in a fixed order with a fixed report | After building, once per change |
| `AGENTS.md` | A task-to-file routing table, the decision rule and the after-change steps | Always loaded |

Templates are in [assets/templates](assets/templates). The rendered check is
[assets/ui-inspect](assets/ui-inspect). The reasons behind the split, with sources, are in
[references/rationale.md](references/rationale.md); repositories don't copy them.

## Pick the mode

- **Set up:** the project has no UI guidance. Follow [The steps](#the-steps).
- **Adopt:** the project has UI guidance in another form, such as a long `ux.md`, a UI skill,
  rules in `AGENTS.md` or a visual design doc. Read [references/adopt.md](references/adopt.md),
  then follow [The steps](#the-steps) with its additions.
- **Draft:** the owner is away, or several agents are drafting competing identity directions in
  parallel before anything ships. Follow [The steps](#the-steps), mark every unapproved choice
  *Provisional*, and put draft tokens, a storybook, sample screens and screenshots in the
  standard `design/` layout ([references/identity.md](references/identity.md#draft-mode-and-reference-layout)).
- **Change the guidance:** follow the project's `docs/design/index.md`.

Everyday UI work and review in a project that has adopted the structure don't need this skill.
Its `AGENTS.md` routes them.

## The steps

Work with the owner. They own every product decision and the identity; you draft, show and
ask. One question at a time where an answer changes what you ask next.

1. **Name the areas.** List the parts of the product a person works in, from the running app,
   the code or the owner's description. An area has its own primary persona or its own set of
   decisions: a window, a region of a window or a group of screens. Small products have a few;
   large ones can have a dozen.
2. **Write journeys.md.** Ask who uses the product, what they know and don't know, and what
   they want. For a product with one user, personas are the same person in different
   situations, such as "reviewing at the end of the day" and "capturing an idea mid-task". Give
   each area one primary persona and list what the area leaves out. Write one anchor journey
   per primary persona, with the places people get stuck.
3. **Decide the identity.** Follow [references/identity.md](references/identity.md). Don't fill
   it in from defaults; this is the step that keeps the product from looking generic. Record
   explicitly what the product leaves out (such as a second theme, narrow/mobile layouts, zoom
   or ARIA) under Standing decisions rather than carrying unused template assumptions.
4. **Write system.md.** Fill every section of the template, including the Signals table,
   Contrast floors and Cost budget. Name real tokens and components. Seed Judgment rules with
   the template's defaults and add the project's own.
5. **Write the area files.** Record each decision the owner confirms, with a one-line reason,
   and what the area leaves out.
6. **Write review.md** from the template, with the project's real commands, sizes, appearances
   and isolated launch.
7. **Mechanize.** Follow [references/mechanize.md](references/mechanize.md). Add the checks,
   make them pass on the current code, and list them in system.md and index.md.
8. **Write index.md** from the template and **route AGENTS.md** with
   [assets/templates/agents-section.md](assets/templates/agents-section.md).
9. **Check the result.** No `{placeholder}` is left, every link resolves, every token and
   component system.md names exists, and each file is short enough to read in a few minutes.
10. **Land it in one change** that the owner approves. That approval is the sign-off for every
    decision in it.

## Rules for the docs

- **No silent decision edits.** A decision is anything in `journeys.md`, `areas/*.md`,
  `review.md` or `system.md` other than its Enforced rules table. The value of a token the
  identity names and a check's threshold are decisions too. A change may not add or edit a
  decision in the same change as the code it covers unless the owner explicitly approves it in
  that change. When code needs a decision changed, leave the decision, flag the conflict with
  what the code needs and why, and wait. Typos, broken links and wrong paths are not decisions.
- **Describe what exists.** On shipped branches, the identity, tokens and components in
  `system.md` describe the shipped product, and a decided direction lands together with the
  tokens and shared components that implement it. Only in **Draft** mode may `system.md`
  describe draft tokens and a storybook under `design/` before implementation.
- **One job per file.** A file starts with its Job, Read when and Does not hold block. Content
  that fits another file's job moves there. A new file needs a job no existing file has.
- **Measurable means tooled.** A rule whose check runs green is deleted from prose and named in
  system.md. When a check passes but a screenshot shows the failure, fix the check too.
- **Short enough to read in a few minutes.** A file that grows past that is holding something
  that belongs elsewhere or nowhere.
- **Values live in code.** Colours, sizes and spacing live in the token files. Docs name the
  token and its role, and link to the file.
- **Current state only.** No dates, migration notes, superseded options, progress or
  archaeological remarks. Git tracks when things changed; a decision carries only its reason.
