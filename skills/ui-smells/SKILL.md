---
name: ui-smells
description: Use when creating, redesigning, or reviewing user-facing screens, layouts, components, or UI copy, or when asked to polish a cluttered, noisy, or AI-generated-looking interface.
---

# UI smells

Treat these as warnings to check against intent, not hard bans. If the project already has a
design system or brand guidelines, follow those first. These warnings exist to catch
unmotivated defaults when no product or domain reason justifies them.

**Core test:** every visual element, motion, container, and string should orient the person,
communicate real state, or clarify the next action. If something only exists so the screen
looks busier, more "technical", or more "finished", remove it.

## Warnings

### 1. Monospace eyebrows and tactical furniture
- **Watch for:** Tiny uppercase, letter-spaced monospace labels stamped above headings or
  cards (`01 — OVERVIEW // ACTIVE`, `// CONFIGURATION MODULE`).
- **Check:** Is this genuine terminal output, a serial number, or a structured identifier the
  user needs? If the heading alone (`Project Settings`) communicates what the section is, drop
  the eyebrow.

### 2. Context and plumbing leakage in copy
- **Watch for:** Text that exposes build tools, architecture, prompt/brief phrasing, or
  internal data model names (`Built with …`, `Processed locally in your browser` where the
  user does not care, internal queue/worker jargon, or enum keys turned into labels like
  `Save 3 contacts as known people`).
- **Check:** Read every string from the user's point of view. Keep privacy or async-progress
  notes only when they answer a real user question; translate internal states into
  user-meaningful outcomes and delete the rest.

### 3. Static badges and idle motion ("fake telemetry")
- **Watch for:** Pulsing status dots, or badges for perpetual default facts (`ACTIVE` on a
  logged-in profile, `VERIFIED` beside an internal logo, `LIVE` or `SYNCED` on static views).
- **Check:** Does the badge mark a meaningful distinction or changing state (an error,
  disconnected state, active sync, draft vs. published, unread count)? If it is always true
  for everyone viewing the screen, omit it. Reserve pulsing or looping animation for genuinely
  in-flight work.

### 4. Default purple and aurora palettes
- **Watch for:** Unprompted indigo/violet primary buttons, diagonal accent gradients, or
  blurred background "aurora" blobs when nothing in the product's brand asks for them.
- **Check:** Was this palette chosen for the product or reached for by default? Prefer
  high-contrast neutrals with a deliberate accent, and solid fills unless a gradient serves
  hierarchy or an established brand.

### 5. Card inception and decorative tabs
- **Watch for:** Bordered cards nested inside bordered cards, uniform grids of identical boxes
  for hierarchical or unrelated content, or colored notches/stripes ("fingernails") stuck onto
  card edges.
- **Check:** Uniform card grids fit genuinely homogeneous collections (galleries, catalogs,
  pickers). Elsewhere, separate content with spacing, typography, and divider rules, and make
  the primary workspace larger than secondary details.

### 6. Decorative emoji prefixes
- **Watch for:** Emojis prefixed onto headings, navigation links, controls, or feature bullets
  (`🚀 Fast Performance`, `✨ Smart Workflows`, `💡 Pro Tip`) as a substitute for iconography.
- **Check:** Does the product's tone or user-authored content call for emojis (such as social
  apps or user-chosen workspace icons)? Otherwise drop them, and use a single consistent icon
  set only where an icon aids scanning.

### 7. Performative marketing copy and redundant hints
- **Watch for:** Generic hype verbs and formulas (*elevate, supercharge, unleash, streamline,
  empower, unlock*, *"It's not just X — it's Y"*), stacked taglines on login or workspace
  screens, helper text that repeats a button's label, or disabled buttons whose label is an
  instruction (`Select items to import`).
- **Check:** Persuasive copy belongs on marketing surfaces (without the clichés). Inside app
  chrome, use plain, literal nouns and verbs; if a control needs a sentence to explain its own
  label, tighten the label instead.

### 8. Second-order "tasteful AI" styling
- **Watch for:** Over-correcting away from generic dark/purple UI into the predictable
  counter-cliché: warm cream/oatmeal background, high-contrast editorial serif paired with
  monospace, terracotta or sage accents, and decorative `//` prefixes.
- **Check:** Does an editorial or print aesthetic actually fit the domain and brand? Match the
  visual language to the tool and its users rather than trading one default look for another.

## Quick audit

Before finishing a screen, component, or UI review, check:

| Area | Good sign | Warning sign |
| --- | --- | --- |
| **Motivation** | Every border, gradient, and animation communicates state or hierarchy. | Kept because "it looked too plain without it." |
| **Eyebrows** | Monospace tags only for real IDs, codes, or terminal output. | `01 // OVERVIEW` above an ordinary heading. |
| **Badges** | Shown for non-default states, meaningful categories, or real in-flight work. | Pulsing dots on static items; `ACTIVE` on always-active views. |
| **Copy scope** | Speaks to the user's task in their terms. | Mentions tech stack, prompt constraints, or raw enum/queue names. |
| **Copy voice** | Direct, literal nouns and verbs in app chrome. | Hype clichés (*supercharge, unleash, empower*) or hints repeating button labels. |
| **Layout** | Whitespace and type contrast carry hierarchy; grids match homogeneous data. | Nested bordered cards or identical boxes for primary and secondary content. |
| **Icons** | Consistent icon set where icons aid scanning. | Emojis decorating headings, nav items, or controls. |
| **Aesthetic** | Chosen for the domain or existing brand. | Unprompted purple/aurora gradients or default oatmeal-and-serif styling. |
