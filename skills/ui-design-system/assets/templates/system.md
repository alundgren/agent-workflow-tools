# {Product} design system

> - **Job:** The identity, the principles that help you say no, the emphasis ladder, which tool checks each rule, and the shared words.
> - **Read when:** You build or style a component, write UI copy, or need to know what enforces a rule.
> - **Does not hold:** What a screen shows ([areas/](./areas/)), who it is for ([journeys.md](./journeys.md)), review steps ([review.md](./review.md)) or token values ({token files}).

## Identity

{Owner} decided this. A change keeps it and never trades it for a generic look.

- **Look:** {One or two sentences naming a material or scene.} With the wordmark hidden, every
  screen, including sign-in, loading and errors, still looks like {Product}.
- **Type:** {Display face} for {where}. {UI face} for the interface. Monospace only for
  {identifiers where characters must be told apart}.
- **Colour:** {Surfaces}. The accent `{token}` marks interaction only: buttons, links,
  selection and focus. {Role colours, each with its one meaning.}
- **Depth:** Raised can be pressed, inset holds a value, flat is information. {The one shadow
  style.}
- **Subject first:** {What content is brighter than the chrome, or delete this line.}
- **Not us:** {Generic looks turned down by name.}

## Principles

Each principle exists to help turn something down. When work breaks one, fix the work,
not the principle.

1. **{Principle.}** {One sentence.} *Why:* {the reason}. Say no to {what it rules out}.

## Emphasis ladder

Emphasis follows rank. A rung follows the size of the decision, not how often it is used.

| Rung | Holds | Treatment |
| :--- | :--- | :--- |
| 1. Primary action | The one next step in a view | {Strongest treatment. At most one per view} |
| 2. Current location | Where the person is | {Second strongest, distinct from rung 1} |
| 3. Secondary actions and navigation | Other moves | {Treatment} |
| 4. Tool controls | Frequent small adjustments | {Treatment} |
| 5. Tertiary text actions | Rare or reversible actions | {Treatment} |
| 6. Static text | Labels, facts and statuses | No container |

## Standing decisions

Settled. Reviewers don't raise these as gaps.

- **Supported sizes:** {Designed width, and the smallest width and zoom that must still work.}
- **Appearances:** {Light, dark, system, or one theme and why.}
- **Casing:** {Sentence case or the chosen convention.}

## Enforced rules

Tools check these. Reviewers read the output instead of checking by hand.

| Rule | Checked by |
| :--- | :--- |
| {Rule in one line} | `{command or lint rule}` |

## Judgment rules

No tool checks these well. Review judges them.

- **{Rule.}** {One or two sentences.}

## Choosing controls

| Need | Use | Not |
| :--- | :--- | :--- |
| The view's one main action | {Primary control} | A second primary |
| A problem someone must act on | {Persistent message} | A toast |
| A read-only fact or status | Flat text | A control that does nothing |

## Words

- Buttons are a verb or verb and object. A trigger, its dialog title and its confirm button
  share one verb.
- Errors say what happened and what to do next.

| Concept | Use | Avoid |
| :--- | :--- | :--- |
| {Concept} | {Term} | {Terms that mean the same thing} |
