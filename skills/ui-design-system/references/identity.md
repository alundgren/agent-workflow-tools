# Deciding the identity

An interface assembled from framework defaults looks like every other one: system font at
one weight, grey cards with 1 px borders and soft blurred shadows, one accent on everything,
every control the same height and loudness. Nothing is wrong with any one screen, and the
product has no face and no hierarchy. The identity section of system.md exists to prevent
that, and it has to be decided, not inferred.

The person owns the identity. Your job is to give them real choices and make the chosen one
precise enough that later changes can't drift back to defaults.

## What the identity must contain

| Part | What it says | Example |
| --- | --- | --- |
| **Look** | One or two sentences naming a material or physical scene, not adjectives | "Rag-paper ledger sheets on a pale ash-wood desk beside a deep spruce rail." "Dark, playful comic ink: hard offset shadows and a painted, cel-shaded 3D look." |
| **Wordmark test** | With the logo hidden, every screen, including sign-in, loading and errors, is still recognisably this product | Stated as a rule, then checked in review |
| **Type** | A display or heading face with character, a UI face, and monospace only where characters must be told apart | Bungee for display, Barlow for UI. Newsreader for page titles, Plus Jakarta Sans for UI |
| **Colour jobs** | Neutral surfaces, one accent whose only job is interaction, role colours each with one meaning | "The accent marks buttons, links, selection and focus, never static text or decoration" |
| **Depth language** | What raised, inset and flat mean, and the one shadow style | "Raised can be pressed, inset holds a value, flat is information. Shadows are hard offsets, never blurred" |
| **Emphasis ladder** | 4–6 rungs from the one primary action down to static text, each with its treatment | See below |
| **Not us** | The generic looks this product turns down by name | "No glass, glows or backdrop blur. No card grids for lists. No gradient accent" |
| **Subject first** | What content is brighter than the chrome, if any | "The character is the brightest thing on screen" |

## The emphasis ladder

The ladder is what makes a screen read in the right order. Without one, every control gets
the same treatment and the screen goes flat.

| Rung | Holds | Treatment |
| --- | --- | --- |
| 1. Primary action | The one next step in the view | The strongest treatment the identity has. At most one per view |
| 2. Current location | Where the person is | The second strongest, distinct from rung 1 |
| 3. Secondary actions and navigation | Other moves | A clearly pressable control, quieter than rung 1 |
| 4. Tool controls | Frequent small adjustments | Compact, low contrast face |
| 5. Tertiary text actions | Rare or reversible actions | Text with an underline or hover affordance |
| 6. Static text | Labels, facts, statuses | No container |

A rung follows the size of the decision, not how often it is used. Undo is used constantly
and sits low. Export is used rarely and sits high. Rare destructive actions such as Reset,
Delete and Sign out are never the loudest thing in a region.

## How to decide it with the person

1. **Collect what they like.** Ask for two or three products, objects, places or print styles
   whose feel they want, and anything they dislike. Ask what the product is for and how it
   should feel to use for an hour.
2. **Read the subject.** If the product shows someone's content, such as characters, images or
   documents, decide whether the chrome steps back from it and how.
3. **Offer three directions.** Write each as a filled identity table and render the same real
   screen in each: one primary action, a navigation state, a form, a list and an empty state.
   Make the directions genuinely different in material, type and depth. One safe direction and
   two variations of it is not a choice.
4. **Let them pick and combine.** Revise the picked direction until they say it is theirs.
   Keep the rendered screen as the reference for later review, outside tracked guidance if
   it contains third-party material.
5. **Write it down precisely.** Fill the identity table in system.md, name the tokens each part
   uses and add the ladder with this product's treatments.

Ask before adding fonts or assets, and record the license of any font or art the identity
brings in.

## Familiar before novel

The identity changes how controls look, never how they work. Keyboard behaviour, platform
conventions, focus, and the meaning of common controls stay standard. A distinctive look that
makes people relearn a select or a checkbox is a defect.
