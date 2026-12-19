# agent-workflow-tools

Agent skills for Codex, Claude Code, Antigravity and other agents that read `SKILL.md`.

## Install

```sh
npx skills add alundgren/agent-workflow-tools                  # pick skills and agents interactively
npx skills add alundgren/agent-workflow-tools --skill <skill-name>
```

Add `-g` to install for your user instead of the current project. Replace the
source with a local path or git URL if you install from a clone.

## Skills

| Skill | What it does |
| --- | --- |
| [`db-diagram`](skills/db-diagram/SKILL.md) | Draws a database schema, or a change to one, as a pannable and zoomable HTML diagram. The agent writes the schema as JSON and a small Node script builds the page. |
| [`ui-design-system`](skills/ui-design-system/SKILL.md) | Sets up or adopts short, layered UI guidance under `docs/design`: personas and journeys, a decided visual identity and emphasis ladder, per-area decisions, tool-checked rules and a review guide. Includes a Playwright check of the rendered UI for web and Electron apps. |
| [`audit-agent-guidance`](skills/audit-agent-guidance/SKILL.md) | Turns agent-facing prose into code, types, lints and tests, then runs a blinded ablation eval to keep only the text that measurably helps. Borrowed from Lauren Tan ([@poteto](https://github.com/poteto)). |
| [`plan-presentation`](skills/plan-presentation/SKILL.md) | *(Draft)* Authors a widescreen, high-contrast HTML architecture or plan presentation with inline SVG diagrams, pseudocode, decision tables, risk maps, and vertical execution slices for Scope or a browser. |

