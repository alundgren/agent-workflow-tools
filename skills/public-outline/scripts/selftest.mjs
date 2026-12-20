#!/usr/bin/env node
// Self-test for public-outline extraction, semantic diffing, and HTML rendering.
// Usage: node selftest.mjs [--ts /path/to/typescript]

import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const cliScript = path.join(here, "cli.mjs");
const tsFlagIdx = process.argv.indexOf("--ts");
const tsArgs = tsFlagIdx >= 0 && process.argv[tsFlagIdx + 1] ? ["--ts", process.argv[tsFlagIdx + 1]] : [];

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "public-outline-selftest-"));
const repoDir = path.join(tmp, "sample-repo");
const plainHtmlPath = path.join(tmp, "plain.html");
const diffHtmlPath = path.join(tmp, "diff.html");

function git(args) {
  execFileSync("git", args, {
    cwd: repoDir,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function writeRel(relPath, content) {
  const full = path.join(repoDir, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
}

function extractEmbeddedOutline(html) {
  const m = html.match(/window\.__OUTLINE__ = (\{[\s\S]*?\});\s*<\/script>/);
  assert.ok(m, "generated HTML must embed window.__OUTLINE__");
  return JSON.parse(m[1]);
}

try {
  // Commit 1 (base)
  fs.mkdirSync(repoDir, { recursive: true });
  git(["init", "-b", "main"]);
  git(["config", "user.email", "test@example.com"]);
  git(["config", "user.name", "Test"]);

  writeRel("package.json", JSON.stringify({ name: "@acme/sample-app", private: true }));
  writeRel(
    "src/store.ts",
    `export interface UserRecord {
  id: string;
  name: string;
}

export type Role = "admin" | "member";

export class UserStore {
  constructor(private readonly dbPath: string) {}
  getUser(id: string): UserRecord | null {
    return null;
  }
  removeLegacy(id: string): void {}
}

export function formatLabel(user: UserRecord): string {
  return user.name;
}
`,
  );
  writeRel(
    "src/service.ts",
    `import { formatLabel, UserRecord, UserStore } from "./store";

function privateHelper(user: UserRecord): string {
  return formatLabel(user);
}

export function describeUser({ store, id }: { store: UserStore; id: string }): string {
  const u = store.getUser(id);
  return u ? privateHelper(u) : "";
}
`,
  );

  git(["add", "."]);
  git(["commit", "-m", "initial"]);

  // Commit 2 (head): modify signature, remove method, add new file + Schema.Struct
  writeRel(
    "src/store.ts",
    `export interface UserRecord {
  id: string;
  name: string;
  email: string;
}

export type Role = "admin" | "member" | "viewer";

export class UserStore {
  constructor(private readonly dbPath: string) {}
  getUser(id: string, includeArchived?: boolean): UserRecord | null {
    return null;
  }
}

export function formatLabel(user: UserRecord): string {
  return user.name;
}
`,
  );
  writeRel(
    "src/schema.ts",
    `declare const Schema: any;

export const CreateUserInput = Schema.Struct({
  name: Schema.String,
  email: Schema.optional(Schema.String),
});
export type CreateUserInput = typeof CreateUserInput.Type;

export function validateInput(input: CreateUserInput): boolean {
  return Boolean(input.name);
}
`,
  );

  git(["add", "."]);
  git(["commit", "-m", "update contracts"]);

  // 1. Plain outline run
  let res = spawnSync(process.execPath, [cliScript, "--repo", repoDir, "--out", plainHtmlPath, ...tsArgs], {
    encoding: "utf8",
  });
  assert.equal(res.status, 0, `plain CLI run failed:\n${res.stderr}`);
  const plainHtml = fs.readFileSync(plainHtmlPath, "utf8");
  assert.ok(!plainHtml.includes("fonts.googleapis.com"), "HTML should be self-contained without CDN links");

  const plainOutline = extractEmbeddedOutline(plainHtml);
  assert.equal(plainOutline.repoName, "sample-app");
  assert.equal(plainOutline.files.length, 3);

  // Verify destructured param collapsed to contract type (no duplicate binding name)
  const describeSym = plainOutline.symbols["src/service.ts::describeUser"];
  assert.ok(describeSym, "describeUser should be extracted");
  assert.equal(describeSym.params.length, 1);
  assert.equal(describeSym.params[0].name, "");
  assert.match(describeSym.params[0].type, /store: UserStore; id: string/);

  // Verify transitive call through same-file private helper reaches public formatLabel
  const calleeIds = describeSym.calls.map((c) => c.to);
  assert.ok(calleeIds.includes("src/store.ts::UserStore.getUser"), "should record UserStore.getUser call");
  assert.ok(calleeIds.includes("src/store.ts::formatLabel"), "should collapse privateHelper into formatLabel");

  // Verify Schema.Struct conversion and typeof Foo.Type deduplication
  const schemaFile = plainOutline.files.find((f) => f.file === "src/schema.ts");
  assert.ok(schemaFile, "src/schema.ts should be present");
  assert.equal(schemaFile.types.length, 1, "duplicate typeof CreateUserInput.Type should be deduped");
  assert.deepEqual(schemaFile.types[0].fields, [
    { name: "name", type: "string" },
    { name: "email?", type: "string" },
  ]);

  // 2. Diff outline run (HEAD~1..HEAD)
  res = spawnSync(
    process.execPath,
    [cliScript, "--repo", repoDir, "--diff", "HEAD~1..HEAD", "--out", diffHtmlPath, ...tsArgs],
    { encoding: "utf8" },
  );
  assert.equal(res.status, 0, `diff CLI run failed:\n${res.stderr}`);
  const diffHtml = fs.readFileSync(diffHtmlPath, "utf8");
  const diffOutline = extractEmbeddedOutline(diffHtml);

  const storeFile = diffOutline.files.find((f) => f.file === "src/store.ts");
  const addedFile = diffOutline.files.find((f) => f.file === "src/schema.ts");
  const untouchedFile = diffOutline.files.find((f) => f.file === "src/service.ts");
  assert.equal(storeFile.change, "modified");
  assert.equal(addedFile.change, "added");
  assert.equal(untouchedFile.change, "unchanged");

  assert.equal(diffOutline.symbols["src/store.ts::UserStore.getUser"].change, "signature");
  assert.equal(diffOutline.symbols["src/store.ts::UserStore.removeLegacy"].change, "removed");
  assert.equal(diffOutline.symbols["src/schema.ts::validateInput"].change, "added");

  // Verify topbar markup has Mark changes toggle, hidden-when-unmarked change nav, and Collapse all
  assert.ok(diffHtml.includes('id="btn-marks"'));
  assert.ok(diffHtml.includes('id="change-nav"'));
  assert.ok(diffHtml.includes("Collapse all"));

  console.log("All public-outline selftest checks passed.");
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
