# Personas and journeys

> - **Job:** Decide who each area is for, what they need first, and what is deliberately left out, before anyone builds.
> - **Read when:** Scoping a feature, deciding what goes on a screen or in shared chrome, or cutting scope.
> - **Does not hold:** Component and copy rules ([system.md](./system.md)), per-area decisions ([areas/](./areas/)), or a list of bugs.

Each area is designed for one primary persona. Other people can still do their work there,
but they don't add things to its default view. These are the owner's decisions
([index.md](./index.md#the-decision-rule)).

## Personas

Defined by what people know and want, never by demographics. In a product with one user,
personas are the same person in different situations.

| Persona | Knows | Doesn't know | Wants |
| :--- | :--- | :--- | :--- |
| **{Persona}** | {Domain knowledge they bring} | {What the product must not assume} | {The outcome they came for} |

{State accessibility, keyboard and zoom commitments here, or point to Standing decisions in system.md for anything deliberately left out.}

## Areas and what they leave out

The last column matters most.

| Area | Primary persona | Top jobs | Not designed for | What we leave out |
| :--- | :--- | :--- | :--- | :--- |
| **{Area}** | {Persona} | {Two or three jobs} | {Other people, situations or modes that don't add to this view} | {Things turned down so the view stays clear} |

## Anchor journeys

Real paths across screens, windows or modes, with the places people get stuck even when every
screen follows the system. Walk the ones a change touches, in an isolated instance of the
app, from the stated start.

### {Number}. {Persona}: {goal}

Start: {state, and the synthetic data that produces it}

| Step | What they do | Where they might get stuck |
| :--- | :--- | :--- |
| 1 | {Action} | {Failure the person would hit} |
