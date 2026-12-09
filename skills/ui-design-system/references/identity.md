# Deciding the identity

An interface assembled from framework defaults looks like every other one: system font at
one weight, grey cards with 1 px borders and soft blurred shadows, one accent on everything,
every control the same height and loudness. Nothing is wrong with any one screen, and the
product has no face and no hierarchy. The identity section of system.md exists to prevent
that, and it has to be decided, not inferred.

The owner decides the identity. Your job is to give them real choices and make the chosen
one precise enough that later changes can't drift back to defaults.

## What the identity must contain

| Part | What it says | Example |
| --- | --- | --- |
| **Look** | One or two sentences naming a material, object or scene, not adjectives. A specific reference implies most other choices; a vague one needs a long "Not us" list to hold | "Rag-paper ledger sheets on a pale ash-wood desk beside a deep spruce rail." "Dark, playful comic ink: hard offset shadows and a painted, cel-shaded 3D look." |
| **Wordmark test** | With the logo hidden, every product-owned screen, including startup, empty, loading and error states, is still recognisably this product | Stated as a rule and checked in review |
| **Type** | The display or heading treatment with character, the UI face, and monospace only where characters must be told apart. One family with a strong weight and size contrast is a valid choice | Bungee for display, Barlow for UI |
| **Colour jobs** | Neutral surfaces, one accent whose only job is interaction, role colours each with one meaning and a non-colour signal. Check signal colours for separation across red-green and yellow-blue opponency axes (including protan/deutan vision) | "The accent marks buttons, links, selection and focus, never static text or decoration" |
| **Depth and surfaces** | What tells a pressable thing from a value from static information, and the one shadow or border style | "Raised can be pressed, inset holds a value, flat is information. Shadows are hard offsets" |
| **Corners, density and icons** | Corner character, how tight the layout is, and the icon set and stroke | "Cut-sheet corners of 2–4 px, comfortable desktop density, one 1.8 px stroke icon set" |
| **Motion** | What moves, why it moves, its duration/curve tokens by mass, pointer stability ("nothing moves under the pointer"), and reduced-motion behaviour | "Press depresses 3 px and springs back; heavy dialogs drop with one short rebound; no fades or idle loops" |
| **Appearances** | Each supported appearance, or explicitly one look with no theme switch and why | "Dark is lamp-lit paper, not grey #121212" or "One look: material identity, no theme switch" |
| **Intensity and ornament** | Tokenised texture/grain strength and an explicit ration list for every decorative mark | "Texture strength lives in two tokens; corner bolts appear on dialogs only" |
| **Borrowed surfaces** | Where the identity stops: title bar, native menus and dialogs, embedded editors and the person's own content. These keep platform or authored looks and are exempt from the wordmark test | "Artifact HTML and drawings keep their authored colours; only the chrome is ours" |
| **Not us** | Generic looks and LLM UI habits turned down by name | "No glass, glows or backdrop blur. No tracked uppercase eyebrow labels. No coloured edge stripes on cards. No gradient accent or fade-ins" |
| **Subject first** | What content is brighter than the chrome, if any | "The character is the brightest thing on screen" |
| **Reference** | Where a reviewer sees the identity applied: a component gallery, storybook, a dev route or a named window state | "`/design-gallery` in dev builds" |

A desktop app bundles its fonts. The app icon is part of the identity.

## One meaning per signal

Every visual signal — colour, form, position and weight — must carry one meaning across the whole
product. Don't reuse a colour for two unrelated states (such as green for both "switch is on"
and "action succeeded", or yellow for primary action, in-progress, done and warning). Write a
**Signals** table in `system.md` listing each meaning, its colour, its icon/glyph, and its form
and place, and check every component against it in review.

## Contrast, cost and intensity calibration

- **Contrast:** check every text style (including disabled text and placeholders) against the
  actual surface and texture behind it: 4.5:1 for normal text, 3:1 for large text and icons.
- **Cost:** textured or tactile looks can trash frame rates if built with runtime SVG filters,
  `backdrop-filter`, full-window blurs or layout-thrashing animations. Pre-bake textures as
  static tiles, restrict looping or large-area motion to `transform` and `opacity`, and record
  a Cost budget in `system.md`.
- **Calibrate intensity at 1:1:** inspect textures, grain, stripes, borders and status lights at
  real desktop size beside real content. First drafts routinely come out ~20% too strong; put
  strength behind tokens and dial them back until the frame stays calmer than the subject.
- **Reject LLM UI habits:** actively check drafts against common generic AI defaults — tracked
  uppercase "eyebrow" labels above groups, coloured accent stripes down one edge of rounded
  cards, unchosen cream-paper + editorial-serif ("tasteful AI") styling, rows of identical KPI
  cards, badges on permanent facts, and fade-in-from-nothing animations.

## The emphasis ladder

The ladder is what makes a screen read in the right order. Without one, every control gets
the same treatment and the screen goes flat.

| Rung | Holds | Treatment |
| --- | --- | --- |
| 1. Primary action | The one next step in the window or topmost overlay | The strongest treatment the identity has. At most one; a reading view may have none |
| 2. Current location | Where the person is | The second strongest, distinct from rung 1 |
| 3. Secondary actions and navigation | Other moves | A clearly pressable control, quieter than rung 1 |
| 4. Tool controls | Frequent small adjustments | Compact, low contrast face |
| 5. Tertiary text actions | Rare or reversible actions | Text with an underline or hover affordance |
| 6. Static text | Labels, facts, statuses | No container |

A rung follows the size of the decision, not how often it is used. Undo is used constantly
and sits low. Export is used rarely and sits high. Rare destructive actions such as Reset,
Delete and Sign out are never the loudest thing in a region.

## How to decide it with the owner

1. **Collect what they like.** Ask for two or three products, objects, places or print styles
   whose feel they want, and anything they dislike. Ask what the product is for and how it
   should feel to use for an hour.
2. **Read the subject.** If the product shows someone's content, such as characters, images or
   documents, decide how the chrome steps back from it and where borrowed surfaces begin.
3. **Offer three directions.** Write each as a filled identity table. Render each as a
   standalone HTML preview of the same representative moment: real copy and synthetic data, one
   primary action, the current location, and a pair of states that matter for this product,
   such as a list and its empty state, in every supported appearance. Previews don't touch the
   app. Make the directions genuinely different in material, type and depth. One safe direction
   and two variations of it is not a choice.
4. **Let them pick and combine.** Revise the picked direction until the owner says it is theirs.
   Keep previews outside tracked files; once the identity is built, the Reference in system.md
   is what reviewers use.
5. **Write it down precisely.** Fill the Identity section and the ladder in system.md with this
   product's treatments, and name the tokens and components each part uses. Land them with the
   change that builds them.

Ask before adding fonts or assets, and record the license of any font or art the identity
brings in.

## Draft mode and reference layout

When exploring directions while the owner is away, or running several agents in parallel, keep
one predictable layout so directions can be compared directly:

- `design/tokens.css` — draft token sheet
- `design/storybook.html` — interactive gallery of every shared control in every state (default,
  hover, active, focus, disabled, error, loading)
- `design/samples/` — representative high-fidelity screen drafts using real copy and synthetic
  data (including the shell, navigation/drawer and a complex work screen)
- `design/screenshots/` — 1:1 captures of the storybook and each sample at every supported size
- `design/reports/` — contrast, colour-separation, pointer-stability and performance notes

Mark all unapproved decisions in `docs/design/` as *Provisional* until the owner chooses a
direction. Once the chosen identity lands in the app, remove or archive draft-only files so
`docs/design/system.md` describes only what is shipped.

## Familiar before novel

The identity changes how controls look, never how they work. Keyboard behaviour, platform
conventions, focus, and the meaning of common controls stay standard. A distinctive look that
makes people relearn a select or a checkbox is a defect.
