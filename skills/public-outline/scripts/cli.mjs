#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { annotateOutlineDiff, parseChangedLineRanges } from "./diff.mjs";
import { extractOutline, loadTypeScript } from "./extract.mjs";
import { renderOutlineHtml } from "./render.mjs";

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--pr") args.pr = argv[++i];
    else if (a === "--repo") args.repo = argv[++i];
    else if (a === "--diff") args.diff = argv[++i];
    else if (a === "--out") args.out = argv[++i];
    else if (a === "--ts") args.ts = argv[++i];
    else if (a === "--help" || a === "-h") args.help = true;
  }
  return args;
}

function run(cmd, args, cwd) {
  return execFileSync(cmd, args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function tryMergeBase(cwd, baseRef, headRef) {
  try {
    return run("git", ["merge-base", baseRef, headRef], cwd).trim() || baseRef;
  } catch {
    return baseRef;
  }
}

function parsePrUrl(raw) {
  const m = raw.match(/github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/i);
  if (!m) throw new Error(`Invalid GitHub PR URL: ${raw}`);
  return { owner: m[1], repo: m[2], number: Number(m[3]) };
}

function analyzeGithubPr(prUrl, ts) {
  const { owner, repo, number } = parsePrUrl(prUrl);
  const metaJson = run("gh", [
    "pr",
    "view",
    String(number),
    "--repo",
    `${owner}/${repo}`,
    "--json",
    "title,url,baseRefName,headRefName,baseRefOid,headRefOid",
  ]);
  const meta = JSON.parse(metaJson);

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), `public-outline-${repo}-pr${number}-`));
  const headDir = path.join(tmpRoot, "head");
  const baseDir = path.join(tmpRoot, "base");

  try {
    run("gh", ["repo", "clone", `${owner}/${repo}`, headDir, "--", "--no-checkout", "--filter=blob:none"]);
    run("git", ["fetch", "origin", meta.baseRefOid, meta.headRefOid], headDir);
    const effectiveBase = tryMergeBase(headDir, meta.baseRefOid, meta.headRefOid);
    run("git", ["checkout", "--detach", meta.headRefOid], headDir);
    run("git", ["worktree", "add", "--detach", baseDir, effectiveBase], headDir);

    const headOutline = extractOutline(headDir, { repoNameOverride: repo, ts });
    const baseOutline = extractOutline(baseDir, { repoNameOverride: repo, ts });
    const changedRanges = parseChangedLineRanges(headDir, effectiveBase, meta.headRefOid);

    return annotateOutlineDiff(baseOutline, headOutline, changedRanges, {
      label: `#${number} ${meta.title}`,
      title: meta.title,
      url: meta.url,
      baseRef: meta.baseRefName,
      headRef: meta.headRefName,
    });
  } finally {
    try {
      run("git", ["worktree", "remove", "--force", baseDir], headDir);
    } catch {}
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

function analyzeLocalRepo(repoPath, diffSpec, ts) {
  const absRepo = path.resolve(repoPath);
  if (!diffSpec) {
    return extractOutline(absRepo, { ts });
  }
  const isThreeDot = diffSpec.includes("...");
  const [rawBase, rawHead] = isThreeDot
    ? diffSpec.split("...")
    : diffSpec.includes("..")
      ? diffSpec.split("..")
      : [diffSpec, "HEAD"];
  const headRef = rawHead || "HEAD";

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "public-outline-diff-"));
  const tmpBase = path.join(tmpRoot, "base");
  const tmpHead = path.join(tmpRoot, "head");
  let createdHeadWorktree = false;

  try {
    const resolvedHead = run("git", ["rev-parse", headRef], absRepo).trim();
    const resolvedBaseRaw = run("git", ["rev-parse", rawBase], absRepo).trim();
    const resolvedBase = isThreeDot ? tryMergeBase(absRepo, resolvedBaseRaw, resolvedHead) : resolvedBaseRaw;
    const currentHead = run("git", ["rev-parse", "HEAD"], absRepo).trim();

    run("git", ["worktree", "add", "--detach", tmpBase, resolvedBase], absRepo);
    let headDir = absRepo;
    if (resolvedHead !== currentHead) {
      run("git", ["worktree", "add", "--detach", tmpHead, resolvedHead], absRepo);
      headDir = tmpHead;
      createdHeadWorktree = true;
    }

    const headOutline = extractOutline(headDir, { ts });
    const baseOutline = extractOutline(tmpBase, { repoNameOverride: headOutline.repoName, ts });
    const changedRanges = parseChangedLineRanges(absRepo, resolvedBase, resolvedHead);

    return annotateOutlineDiff(baseOutline, headOutline, changedRanges, {
      label: `${rawBase}${isThreeDot ? "..." : ".."}${headRef}`,
      title: `${rawBase}${isThreeDot ? "..." : ".."}${headRef}`,
      url: "",
      baseRef: rawBase,
      headRef,
    });
  } finally {
    try {
      run("git", ["worktree", "remove", "--force", tmpBase], absRepo);
    } catch {}
    if (createdHeadWorktree) {
      try {
        run("git", ["worktree", "remove", "--force", tmpHead], absRepo);
      } catch {}
    }
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

const args = parseArgs(process.argv.slice(2));
if (args.help || (!args.pr && !args.repo)) {
  console.log(`Usage:
  node cli.mjs --pr https://github.com/owner/repo/pull/123 --out outline.html [--ts /path/to/typescript]
  node cli.mjs --repo /path/to/repo [--diff main...HEAD] --out outline.html [--ts /path/to/typescript]`);
  process.exit(args.help ? 0 : 1);
}

const start = Date.now();
const ts = loadTypeScript(args.repo ? [args.repo] : [], args.ts);
const outline = args.pr ? analyzeGithubPr(args.pr, ts) : analyzeLocalRepo(args.repo, args.diff, ts);
const html = renderOutlineHtml(outline);
const outPath = path.resolve(args.out || `${outline.repoName}-outline.html`);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, html, "utf8");

const changedFiles = outline.files.filter((f) => f.change && f.change !== "unchanged").length;
const changedSyms = Object.values(outline.symbols).filter((s) => s.change && s.change !== "unchanged").length;
console.log(
  `Wrote ${outPath} in ${((Date.now() - start) / 1000).toFixed(1)}s — ${outline.files.length} files (${changedFiles} changed), ${Object.keys(outline.symbols).length} callables (${changedSyms} changed).`,
);
