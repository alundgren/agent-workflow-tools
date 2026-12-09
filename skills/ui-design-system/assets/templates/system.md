# {Product} design system

> - **Job:** The identity, the emphasis ladder, the principles, the tokens and components to use, standing decisions, which tool checks each rule, and the shared words.
> - **Read when:** You build or style anything people see, write UI copy, or review a UI change.
> - **Does not hold:** What a screen shows ([areas/](./areas/)), who it is for ([journeys.md](./journeys.md)), review steps ([review.md](./review.md)) or token values ([{token file}]({path})).

## Identity

The owner decided this. A change keeps it and never trades it for a generic look.

- **Look:** {One or two sentences naming a material, object or scene.} With the wordmark
  hidden, every product-owned screen, including startup, empty, loading and error states,
  still looks like {Product}.
- **Type:** {Display or heading treatment} for {where}. {UI face} for the interface. Monospace
  only for {identifiers where characters must be told apart}.
- **Colour:** {Surfaces}. The accent `{token}` marks interaction only: buttons, links,
  selection and focus. {Role colours, each with its one meaning and its non-colour signal.}
- **Depth and surfaces:** {What tells a pressable thing from a value from static information,
  and the one shadow or border style.}
- **Corners, density and icons:** {Corner character, layout density and icon set with stroke.}
- **Motion:** {What moves, curves by mass, pointer stability ("nothing moves under the pointer")
  and reduced-motion behaviour.}
- **Intensity and ornament:** {Tokenised texture/grain strength and which decorative marks are
  allowed, where.}
- **Appearances:** {How the look holds in each supported appearance, or one look with no theme
  switch.}
- **Borrowed surfaces:** {Title bar, native menus and dialogs, embedded editors and authored
  content that keep their own look, or delete this line.}
- **Subject first:** {What content is brighter than the chrome, or delete this line.}
- **Not us:** {Generic looks and LLM UI habits turned down by name.}
- **Reference:** {The gallery, storybook, dev route or window state where the identity can be seen.}

## Signals

Each meaning has one colour and one form, and each colour has one meaning. Every component
shows a state only in the way this table gives, and uses a colour, form or position from it
for nothing else.

| Meaning | Colour | Icon | Form and place |
| :--- | :--- | :--- | :--- |
| Primary action | `{token}` | None | {One per window or topmost overlay} |
| Selected / Current | `{token}` | None | {Selection treatment} |
| Typing / Focus | `{token}` | None | {Focus treatment} |
| Success | `{token}` | {Glyph} | {Always glyph + colour + words} |
| Failure | `{token}` | {Glyph} | {Always glyph + colour + words} |
| Warning | `{token}` | {Glyph} | {Always glyph + colour + words} |
| In progress | `{token}` | {Glyph or bar} | {Determinate and indeterminate forms} |
| Destructive action | `{token}` | {Icon} | {Entry point vs confirmed/interlocked form} |
| Disabled | None | None | {How inactive reads while keeping contrast} |

## Emphasis ladder

Emphasis follows rank. A rung follows the size of the decision, not how often it is used.

| Rung | Holds | Treatment |
| :--- | :--- | :--- |
| 1. Primary action | The one next step in the window or topmost overlay | {Strongest treatment. At most one; a reading view may have none} |
| 2. Current location | Where the person is | {Second strongest, distinct from rung 1} |
| 3. Secondary actions and navigation | Other moves | {Treatment} |
| 4. Tool controls | Frequent small adjustments | {Treatment} |
| 5. Tertiary text actions | Rare or reversible actions | {Treatment} |
| 6. Static text | Labels, facts and statuses | No container |

## Principles

Each principle exists to help turn something down. When work breaks one, fix the work, not
the principle.

1. **{Principle.}** {One sentence.} *Why:* {the reason}. Say no to {what it rules out}.

## Tokens and components

Values live in [{token file}]({path}). Use these roles; don't copy values.

| Role | Token |
| :--- | :--- |
| {Surface, text tier, accent, role colour, focus, spacing, radius, layer, motion} | `{token}` |

| Need | Use | Not |
| :--- | :--- | :--- |
| The one main action | [{Primary component}]({path}) | A second primary |
| A supporting command | [{Secondary component}]({path}) | Link styling for an action |
| A problem someone must act on | [{Persistent message component}]({path}) | A toast |
| A read-only fact or status | Flat text | A control that does nothing |

## Contrast

Every text style in every state (including disabled text and placeholders) reaches 4.5:1
against the surface actually behind it. Large text (24 px+, or 18.66 px+ bold) and icons reach
3:1.

## Cost

{Rules that keep the look cheap to render: pre-baked texture tiles instead of runtime filters
or `backdrop-filter`, `transform`/`opacity`-only animations, no idle loops.}

## Standing decisions

Settled. Reviewers don't raise these as gaps.

- **Platforms:** {Which OSes or browsers. What follows each platform: menu bar, shortcuts,
  window controls, title bar, scrollbars, fonts.}
- **Windows and sizes:** {Windows that exist, default and minimum size, supported zoom, what is
  restored on relaunch. For a web app, the designed width and the smallest supported width.}
- **Appearances:** {Light, dark, system, or one theme and why.}
- **Casing:** {Sentence case or the chosen convention.}
- **Left out on purpose:** {Things a reviewer might expect that the product deliberately
  doesn't have, each with its reason.}

## Enforced rules

Tools check these. Reviewers read the output instead of checking by hand.

| Rule | Checked by |
| :--- | :--- |
| {Rule in one line} | `{command or lint rule}` |

## Judgment rules

No tool checks these well. Review judges them, so build to them.

- **Nothing is a dead end.** Empty, failed, blocked and signed-out states say why and offer the
  one action that moves forward. A failed load never looks empty.
- **No plumbing on screen.** No internal names, IDs, enum keys, raw data or stack traces,
  including in text the product generates.
- **Focus is always visible.** Every focusable element and every element focused by script
  shows the focus treatment.
- **What the screen says is true now.** Counts, statuses and offered actions come from current
  state, and two places showing the same thing agree.
- **{Project rule.}** {One or two sentences.}

## Words

- Buttons are a verb or verb and object. A trigger, its dialog title and its confirm button
  share one verb.
- Errors say what happened and what to do next.

| Concept | Use | Avoid |
| :--- | :--- | :--- |
| {Concept} | {Term} | {Terms that mean the same thing} |
