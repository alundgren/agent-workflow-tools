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
| **Colour jobs** | Neutral surfaces, one accent whose only job is interaction, role colours each with one meaning and a non-colour signal | "The accent marks buttons, links, selection and focus, never static text or decoration" |
| **Depth and surfaces** | What tells a pressable thing from a value from static information, and the one shadow or border style | "Raised can be pressed, inset holds a value, flat is information. Shadows are hard offsets" |
| **Shape, density, icons and motion** | Corner character, how tight the layout is, the icon set and stroke, and what moves and how | "Square corners, compact rows, one 1.5 px stroke icon set, motion only to show where something went" |
| **Appearances** | How the look holds in each supported appearance. Dark mode is designed, not inverted | "Dark is lamp-lit paper, not grey #121212" |
| **Borrowed surfaces** | Where the identity stops: title bar, native menus and dialogs, embedded editors and the person's own content. These keep platform or authored looks and are exempt from the wordmark test | "Artifact HTML and drawings keep their authored colours; only the chrome is ours" |
| **Not us** | Generic looks the product turns down by name | "No glass, glows or backdrop blur. No card grids for lists. No gradient accent" |
| **Subject first** | What content is brighter than the chrome, if any | "The character is the brightest thing on screen" |
| **Reference** | Where a reviewer sees the identity applied: a component gallery, a dev route or a named window state | "`/design-gallery` in dev builds" |

A desktop app bundles its fonts. The app icon is part of the identity.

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

## Familiar before novel

The identity changes how controls look, never how they work. Keyboard behaviour, platform
conventions, focus, and the meaning of common controls stay standard. A distinctive look that
makes people relearn a select or a checkbox is a defect.
