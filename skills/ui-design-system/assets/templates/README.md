# How {Product}'s design guidance works

> - **Job:** List the design files, what each is for, and the rules for changing them.
> - **Read when:** You add or change guidance, or wonder where something belongs.
> - **Does not hold:** Design rules, product decisions or review steps. Those live in the files below.

## The files

| File | Job | Read when | Must not become |
| :--- | :--- | :--- | :--- |
| [journeys.md](./journeys.md) | Personas, the primary persona for each area and what each area leaves out | Before building: scoping and cutting | A bug list to test after the fact |
| [system.md](./system.md) | Identity, principles, the emphasis ladder, which tool checks each rule, and the words | While building: components, styling, copy | Placement specs or prose restating what a check already checks |
| [areas/](./areas/) | One area's product decisions, what it leaves out, and why | When changing that area | A description rewritten to match the code just written |
| [review.md](./review.md) | The judgment a tool can't make, once per change | After building | A checklist or a linter in prose |

{Name the live component reference, such as a gallery or storybook, and the token files.}

## The decision rule

A change may not edit a decision in `journeys.md`, `areas/*.md` or the identity in
`system.md` in the same change as the code it covers, unless {owner} explicitly approves it
in that change. When the code needs a decision changed, leave the doc as it is and flag the
conflict: which decision, what the code needs and why. Typos, broken links and wrong paths
are not decisions.

## Checks

| Command | What it checks |
| :--- | :--- |
| `{lint command}` | {Source checks, such as token-only colours and shared controls} |
| `{rendered check command}` | {Rendered checks, such as overflow, covered controls and console errors} |

When a check passes but a screenshot shows the failure it should catch, fix the check too.

## Changing the guidance

- **New decision:** add it to the area file with the date and a one-line reason, in its own
  change or with approval.
- **A judgment rule became measurable:** add the check, delete the prose and name the check in
  system.md.
- **New file:** only for a job no existing file has. Give it the Job, Read when and Does not
  hold block and add it to the table above.
- **Keep files short.** A file that takes more than a few minutes to read holds something that
  belongs elsewhere or nowhere.
