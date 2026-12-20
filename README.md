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
| [`ui-smells`](skills/ui-smells/SKILL.md) | A warning list and quick audit for common AI-generated UI and copy smells (unmotivated chrome, monospace eyebrows, fake telemetry, default palettes, nested cards, emoji prefixes, leaked implementation copy, and hype phrasing). Adapted from [birep's LLM UI Smells gist](https://gist.github.com/birep/bb865b2799d3f86d55fde62d7911afbb). |
| [`audit-agent-guidance`](skills/audit-agent-guidance/SKILL.md) | Turns agent-facing prose into code, types, lints and tests, then runs a blinded ablation eval to keep only the text that measurably helps. Borrowed from Lauren Tan ([@poteto](https://github.com/poteto)). |
| [`plan-presentation`](skills/plan-presentation/SKILL.md) | Builds a widescreen, high-contrast HTML presentation for an architecture review, implementation/migration plan, or technical report/postmortem. The agent writes a slides fragment and a small Node script wraps it in the Paper/Iron shell and checks typography, code width, encoding, and SVG bounds. |
| [`public-outline`](skills/public-outline/SKILL.md) | Extracts a TypeScript repository's exported contracts (types, schemas, classes, functions, components) and transitive public call trees into a single self-contained HTML outline, with optional semantic diff markers for a branch or GitHub PR. |
| [`skill-creation`](skills/skill-creation/SKILL.md) | Short guardrails for authoring or reviewing `SKILL.md` skills: trigger-only frontmatter descriptions, mechanized checks over prose, minimal generic examples, and portable delivery. |

