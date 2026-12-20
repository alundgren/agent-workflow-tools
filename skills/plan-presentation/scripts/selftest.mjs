#!/usr/bin/env node
// Self-test for scripts/build.mjs (build, --check, and failure rules).
// Usage: node selftest.mjs

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const buildScript = join(here, "build.mjs");
const assetsDir = join(here, "..", "assets");
const tmp = mkdtempSync(join(tmpdir(), "plan-pres-test-"));

function run(args) {
  return spawnSync(process.execPath, [buildScript, ...args], { encoding: "utf8" });
}

try {
  // 1. Build the bundled example deck and verify it passes --check and contains expected output.
  const builtExample = join(tmp, "example.html");
  let res = run([join(assetsDir, "example.slides.html"), builtExample]);
  assert.equal(res.status, 0, `example build failed: ${res.stderr}`);
  const exampleHtml = readFileSync(builtExample, "utf8");
  assert.ok(exampleHtml.includes("01 / 04"), "example counter should show 01 / 04");
  assert.ok(exampleHtml.includes("1 Topology"), "example tabs should be numbered");
  res = run(["--check", builtExample]);
  assert.equal(res.status, 0, `example --check failed: ${res.stderr}`);

  // 2. Multi-digit (10 slides) deck builds cleanly and formats counter / tabs.
  const tenSlides = Array.from({ length: 10 }, (_, i) =>
    `<section class="slide" data-tab="S${i + 1}"><h1>Slide ${i + 1}</h1></section>`,
  ).join("\n");
  const tenIn = join(tmp, "ten.slides.html");
  const tenOut = join(tmp, "ten.html");
  writeFileSync(tenIn, `<!-- deck: title="Ten Slides" brand="ten" -->\n${tenSlides}\n`, "utf8");
  res = run([tenIn, tenOut]);
  assert.equal(res.status, 0, `10-slide build failed: ${res.stderr}`);
  const tenHtml = readFileSync(tenOut, "utf8");
  assert.ok(tenHtml.includes("01 / 10"), "counter should show 01 / 10");
  assert.ok(tenHtml.includes("10 S10"), "10th tab should be numbered");
  res = run(["--check", tenOut]);
  assert.equal(res.status, 0, `10-slide --check failed: ${res.stderr}`);

  // 3. Failure cases.
  const cases = [
    [
      "tiny SVG font-size",
      `<section class="slide" data-tab="Diag"><svg viewBox="0 0 200 100" aria-label="test"><text x="10" y="20" font-size="10">tiny</text></svg></section>`,
      /font-size="10"/,
    ],
    [
      "tiny inline CSS font-size",
      `<section class="slide" data-tab="Text"><p style="font-size: 11px">tiny</p></section>`,
      /font-size: 11px/,
    ],
    [
      "external CDN script",
      `<section class="slide" data-tab="Ext"><script src="https://cdn.example.com/a.js"></script></section>`,
      /External <script src>/,
    ],
    [
      "external font stylesheet",
      `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter" /><section class="slide" data-tab="Ext"><p>hi</p></section>`,
      /External <link href>/,
    ],
    [
      "UTF-8 BOM",
      `\uFEFF<section class="slide" data-tab="Bom"><p>hi</p></section>`,
      /UTF-8 BOM/,
    ],
    [
      "mojibake em-dash",
      `<section class="slide" data-tab="Enc"><p>bad \u00E2\u20AC\u201D dash</p></section>`,
      /corrupted em-dash/,
    ],
    [
      "overlong 2-col pre line",
      `<section class="slide" data-tab="Code"><div class="grid-2"><pre>${"a".repeat(70)}</pre></div></section>`,
      /limit 62/,
    ],
    [
      "overlong full-width pre line",
      `<section class="slide" data-tab="Code"><pre>${"a".repeat(95)}</pre></section>`,
      /limit 92/,
    ],
    [
      "SVG missing viewBox and aria-label",
      `<section class="slide" data-tab="Svg"><svg><rect x="0" y="0" width="50" height="50"/></svg></section>`,
      /missing a viewBox/,
    ],
    [
      "SVG text overflowing its rect (real irudd-text QA bug)",
      `<section class="slide" data-tab="Svg"><svg viewBox="0 0 1080 120" aria-label="overflow"><rect x="550" y="20" width="400" height="56" /><text x="566" y="54" class="mono" font-size="13.5">exact viewport lines &middot; cursors &middot; folds &middot; Electron capturePage PNG</text></svg></section>`,
      /likely too wide for its box/,
    ],
    [
      "mid-grey inline text color",
      `<section class="slide" data-tab="Grey"><p style="color: #888888">faint</p></section>`,
      /mid-grey text color/,
    ],
    [
      "forbidden glassmorphism in custom style",
      `<style>.card { backdrop-filter: blur(8px); }</style><section class="slide" data-tab="Glass"><p>hi</p></section>`,
      /backdrop-filter/,
    ],
    [
      "missing data-tab",
      `<section class="slide"><h1>No tab</h1></section>`,
      /empty tab label/,
    ],
  ];

  for (const [name, content, pattern] of cases) {
    const inFile = join(tmp, `${name.replace(/[^a-z0-9]+/gi, "-")}.slides.html`);
    const outFile = join(tmp, `${name.replace(/[^a-z0-9]+/gi, "-")}.html`);
    writeFileSync(inFile, content, "utf8");
    const r = run([inFile, outFile]);
    assert.notEqual(r.status, 0, `expected failure for "${name}", but build succeeded`);
    assert.match(r.stderr, pattern, `unexpected error for "${name}": ${r.stderr}`);
  }

  // 4. Standalone --check catches bad CSS in a hand-edited full HTML file.
  const badStandalone = join(tmp, "bad-standalone.html");
  writeFileSync(
    badStandalone,
    readFileSync(builtExample, "utf8").replace("</style>", ".oops { box-shadow: 0 4px 12px rgba(0,0,0,0.2); }\n</style>"),
    "utf8",
  );
  res = run(["--check", badStandalone]);
  assert.notEqual(res.status, 0, "expected --check to reject box-shadow in standalone HTML");
  assert.match(res.stderr, /box-shadow/);

  console.log(`All ${cases.length + 3} plan-presentation selftest checks passed.`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
