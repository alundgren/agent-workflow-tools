---
name: public-outline
description: Use when asked to review or inspect the public API, exported contracts, or public call tree of a TypeScript repository, branch diff, or GitHub pull request as an interactive outline. Not for database schemas, architecture slide decks, or full implementation-body diffs.
---

# Public outline

Generate a single self-contained HTML outline of a TypeScript repository's exported surface
(types, schemas, classes, functions, React components, and transitive public call trees) with
optional semantic diff markers for a branch or GitHub pull request.

## 1. Run the generator

```sh
# GitHub pull request (uses gh CLI auth; clones base and head into a temp directory)
node <this skill's folder>/scripts/cli.mjs --pr https://github.com/owner/repo/pull/123 --out /tmp/pr-outline.html

# Local repository (plain or with a git diff range)
node <this skill's folder>/scripts/cli.mjs --repo /path/to/repo --out /tmp/repo-outline.html
node <this skill's folder>/scripts/cli.mjs --repo /path/to/repo --diff main...HEAD --out /tmp/diff-outline.html
```

Write generated HTML to a temporary directory unless the person asks to keep it. Do not
commit generated output.

### TypeScript compiler resolution

The extractor uses TypeScript's `ts.TypeChecker` and looks for `typescript` automatically in:
1. `--ts <path>` or `PUBLIC_OUTLINE_TS`
2. The target `--repo` directory's `node_modules`
3. The current working directory's `node_modules`
4. The skill directory's `node_modules`

No install is needed when running from or against a TypeScript workspace that already has
`typescript` installed. Outside one, pass `--ts` pointing at a `typescript` installation or
run `npm install --no-save typescript` in a temporary directory.

For `--pr`, `gh` must be authenticated for the target repository.

## 2. Check the output

Confirm the CLI exits cleanly and reports a sensible non-zero file and callable count. When a
diff shows zero changed files unexpectedly, check the base/head ref range (use `base...head`
for merge-base diffs on diverged branches).

Note one current limitation if relevant: edits confined strictly to private helpers inside a
modified file mark the file `~` without marking callers whose own lines and outgoing public
call set did not change.

## 3. Show it

Use whatever this environment offers for showing an HTML file (a desktop preview or artifact
viewer if available), otherwise hand back the path to the generated HTML file so the person
can open it in a browser. Summarize in one or two sentences what was analyzed (repo or PR and
how many files/callables changed).

Mention the controls once if the person has not used this view before:
- Click chevrons or names to expand/collapse in place; underlined callees focus that symbol.
- `Ctrl`+click (Windows/Linux) or `Cmd`+click (macOS) on any folder, file, class, or function
  hoists that subtree to column 0 (`Esc` steps up, `← Back` restores the previous view and
  scroll position).
- `/` focuses search.
- On diffs, `Mark changes` toggles `+` / `~` / `−` markers; when marks are on, `Prev` /
  `Next change` (or `[` / `]`) steps through changed files.
