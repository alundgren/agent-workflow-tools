## UI work

| Task | Read |
| :--- | :--- |
| Deciding scope, what goes on a screen or in shared chrome, what to cut | [docs/design/journeys.md](docs/design/journeys.md) |
| Building or styling anything people see, or writing UI copy | [docs/design/system.md](docs/design/system.md) |
| Changing one area | [docs/design/system.md](docs/design/system.md) and that area's file in [docs/design/areas/](docs/design/areas/) |
| Reviewing a UI change | [docs/design/review.md](docs/design/review.md) |
| Changing the design guidance itself | [docs/design/index.md](docs/design/index.md) |

Don't add or change a decision in `docs/design/` in the same change as the code it covers
without the owner's explicit approval ([the decision rule](docs/design/index.md#the-decision-rule)).
If the code needs a decision changed, leave the decision and flag the conflict.

After a UI change, run `{lint command}`, `{affected tests command}` and
`{rendered check command}`, then get one review from a subagent or new session given only the
diff and `docs/design/review.md`. If you can't, say so in the change description.
