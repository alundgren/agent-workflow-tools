# Personas and journeys

> - **Job:** Decide who each area is for, what they need first, and what is deliberately left out, before anyone builds.
> - **Read when:** Scoping a feature, deciding what goes on a screen or in shared chrome, or cutting scope.
> - **Does not hold:** Component and copy rules ([system.md](./system.md)), per-area decisions ([areas/](./areas/)), or a list of bugs.

Each area is designed for one primary persona. Other people can still do their work there,
but they don't add things to its default view. These are {owner}'s decisions
([README.md](./README.md#the-decision-rule)).

## Personas

Defined by what people know and want, never by demographics.

| Persona | Knows | Doesn't know | Wants |
| :--- | :--- | :--- | :--- |
| **{Persona}** | {Domain knowledge they bring} | {What the product must not assume} | {The outcome they came for} |

Everyone includes keyboard-only and zoomed users.

## Areas and what they leave out

The last column matters most.

| Area | Primary persona | Top jobs | Not designed for | What we leave out |
| :--- | :--- | :--- | :--- | :--- |
| **{Area}** | {Persona} | {Two or three jobs} | {Who doesn't get to add to this view} | {Things turned down so the view stays clear} |

## Anchor journeys

Real paths across screens, with the places people get stuck even when every screen follows
the system. Walk the ones a change touches, in the running app, from the stated start.

### {Number}. {Persona}: {goal}

Start: {state}

| Step | What they do | Where they might get stuck |
| :--- | :--- | :--- |
| 1 | {Action} | {Failure the person would hit} |
