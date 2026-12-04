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
| [`audit-agent-guidance`](skills/audit-agent-guidance/SKILL.md) | Turns agent-facing prose into code, types, lints and tests, then runs a blinded ablation eval to keep only the text that measurably helps. Borrowed from Lauren Tan ([@poteto](https://github.com/poteto)). |

