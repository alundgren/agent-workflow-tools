---
name: skill-creation
description: Use when asked to create, write, refine, review, or refactor an agent skill (SKILL.md), skill frontmatter, or a skill's scripts, references, and examples. Not for editing project AGENTS.md rules or running an existing skill.
---

# Skill creation

Keep skills small, sharp, and hard to misuse. Capable agents already know general craft; a
good skill nudges them into the right specialist mindset, prevents recurring failure modes,
and puts anything mechanically checkable into code.

## 1. Frontmatter `description` is a trigger, not a summary

Only `name` and `description` sit in the initial prompt. Write `description` strictly as a
**routing condition**:

- Start with `Use when...` and list the real intents, phrasings, and artifacts that should
  activate the skill.
- Add brief exclusions (`Not for ...`) when adjacent prompts would otherwise false-trigger.
- **Never summarize what the skill does or how its workflow runs.** If the agent sees a
  workflow summary in `description`, it often short-circuits and follows the summary instead
  of opening `SKILL.md`.

## 2. Keep `SKILL.md` short; nudge rather than lecture

- Put only the workflow and irreducible judgment calls in `SKILL.md`.
- Move bulky templates, blueprints, or rationale into `assets/` or `references/` and link to
  them on demand.
- Cut generic advice the model already follows. Spend words on the specific traps, tradeoffs,
  and quality bar that distinguish expert output from default agent output.

## 3. Mechanize checkable rules

If a rule can be verified deterministically (schema validity, required fields, encoding/BOM,
size/contrast floors, broken links, output structure), put it in a small zero-dependency
script under `scripts/` with a self-test and delete the redundant prose. Keep prose for
judgment calls a script cannot make.

## 4. Keep examples minimal and generic

- Ship the smallest generic example that demonstrates the input format or idioms.
- Never commit generated build artifacts alongside their source, and never dump a large
  bespoke private project as an example.

## 5. Stay portable

Do not hard-code personal tools, machine-specific paths, or single-host delivery commands
unless the skill is explicitly about that tool. Name the capability needed (for example,
"whatever browser/preview tool is available, or hand back the file path").

## 6. Quick check before finishing

1. Read `description` alone: could an agent guess the workflow and skip `SKILL.md`? If yes,
   strip the summary and leave only the trigger.
2. Could any prose rule be enforced by a small script instead? Move it.
3. Are examples generic, small, and free of committed build output?
4. Any personal/local tool assumptions leaked into instructions or rationale? Remove them.
5. Verify every relative link resolves and run any bundled scripts/self-tests.
