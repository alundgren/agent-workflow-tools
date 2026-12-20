#!/usr/bin/env node
// Builds a self-contained HTML presentation from a slides fragment and validates
// contrast, typography, code line length, SVG bounds, and self-containment.
//
// Usage:
//   node build.mjs <slides.html> <deck.html> [--title "..."] [--brand "..."]
//   node build.mjs --check <deck.html>

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MOJIBAKE = [
  ["\uFFFD", "replacement character (U+FFFD)"],
  ["\u00E2\u20AC\u201D", "corrupted em-dash (â€”)"],
  ["\u00E2\u20AC\u201C", "corrupted en-dash (â€“)"],
  ["\u00E2\u2020\u2019", "corrupted right arrow (â†’)"],
  ["\u00C2\u00B7", "corrupted middot (Â·)"],
  ["\u00C2\u00B5", "corrupted micro sign (Âµ)"],
  ["\u00C3\u2014", "corrupted multiplication sign (Ã—)"],
];

const ENTITY_MAP = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  mdash: "\u2014",
  ndash: "\u2013",
  middot: "\u00B7",
  rarr: "\u2192",
  larr: "\u2190",
  mu: "\u00B5",
  times: "\u00D7",
};

function decodeEntities(text) {
  return text.replace(/&([a-z]+|#\d+|#x[0-9a-f]+);/gi, (match, code) => {
    const lower = code.toLowerCase();
    if (ENTITY_MAP[lower]) return ENTITY_MAP[lower];
    if (lower.startsWith("#x")) return String.fromCodePoint(parseInt(lower.slice(2), 16));
    if (lower.startsWith("#")) return String.fromCodePoint(parseInt(lower.slice(1), 10));
    return match;
  });
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function getAttr(attrText, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i");
  const match = attrText.match(re);
  return match ? (match[1] ?? match[2] ?? "") : null;
}

function setOrAddAttr(openTag, name, value) {
  const escaped = escapeHtml(value);
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"[^"]*"|'[^']*')`, "i");
  if (re.test(openTag)) return openTag.replace(re, `${name}="${escaped}"`);
  return openTag.replace(/>$/, ` ${name}="${escaped}">`);
}

function parseArgs(argv) {
  const positional = [];
  const opts = { check: false, title: null, brand: null };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--check") {
      opts.check = true;
    } else if (arg === "--title" || arg === "--brand") {
      const value = argv[++i];
      if (!value) usageError(`${arg} requires a value.`);
      opts[arg.slice(2)] = value;
    } else if (arg.startsWith("--")) {
      usageError(`Unknown option "${arg}".`);
    } else {
      positional.push(arg);
    }
  }
  return { positional, opts };
}

function usageError(message) {
  if (message) console.error(message);
  console.error("Usage:");
  console.error('  node build.mjs <slides.html> <deck.html> [--title "..."] [--brand "..."]');
  console.error("  node build.mjs --check <deck.html>");
  process.exit(2);
}

function extractDeckMeta(source) {
  const match = source.match(/<!--\s*deck:([\s\S]*?)-->/i);
  if (!match) return {};
  const meta = {};
  for (const m of match[1].matchAll(/([a-z-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    meta[m[1].toLowerCase()] = m[2] ?? m[3] ?? "";
  }
  return meta;
}

function extractSlides(html) {
  const slides = [];
  const openRe = /<section\b([^>]*)>/gi;
  let match;
  while ((match = openRe.exec(html)) !== null) {
    const attrs = match[1];
    const cls = getAttr(attrs, "class") ?? "";
    if (!/\bslide\b/.test(cls)) continue;
    let depth = 1;
    let pos = openRe.lastIndex;
    const tagRe = /<\/?section\b[^>]*>/gi;
    tagRe.lastIndex = pos;
    let endIdx = -1;
    let tag;
    while ((tag = tagRe.exec(html)) !== null) {
      if (tag[0].startsWith("</")) depth--;
      else depth++;
      if (depth === 0) {
        endIdx = tagRe.lastIndex;
        break;
      }
    }
    if (endIdx === -1) break;
    slides.push({
      openTag: match[0],
      attrs,
      full: html.slice(match.index, endIdx),
      inner: html.slice(openRe.lastIndex, endIdx - "</section>".length),
      start: match.index,
      end: endIdx,
    });
    openRe.lastIndex = endIdx;
  }
  return slides;
}

function isMidGreyHex(hex) {
  let digits = hex.slice(1);
  if (digits.length === 3) digits = digits.split("").map((c) => c + c).join("");
  if (digits.length !== 6) return false;
  const r = parseInt(digits.slice(0, 2), 16);
  const g = parseInt(digits.slice(2, 4), 16);
  const b = parseInt(digits.slice(4, 6), 16);
  const spread = Math.max(r, g, b) - Math.min(r, g, b);
  return spread <= 14 && r >= 105 && r <= 215;
}

function checkEncodingAndSelfContainment(raw, problems) {
  if (raw.charCodeAt(0) === 0xfeff) {
    problems.push("File starts with a UTF-8 BOM. Write UTF-8 without BOM.");
  }
  for (const [needle, label] of MOJIBAKE) {
    if (raw.includes(needle)) {
      problems.push(`Detected ${label}. Use HTML entities (&mdash;, &ndash;, &middot;, &rarr;, &mu;) or clean UTF-8.`);
    }
  }
  const externalPatterns = [
    [/<script\b[^>]*\bsrc\s*=\s*["']https?:/i, "External <script src> is forbidden; decks must be self-contained."],
    [/<link\b[^>]*\bhref\s*=\s*["']https?:/i, "External <link href> (stylesheets/fonts) is forbidden; decks must be self-contained."],
    [/@import\s+url\(\s*["']?https?:/i, "External @import url(...) is forbidden; decks must be self-contained."],
  ];
  for (const [re, message] of externalPatterns) {
    if (re.test(raw)) problems.push(message);
  }
}

function checkStyleText(cssText, where, problems) {
  const stripped = cssText
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/[^{}]*:disabled\s*\{[^}]*\}/gi, "");
  for (const m of stripped.matchAll(/font-size\s*:\s*([0-9.]+)\s*px/gi)) {
    const size = Number(m[1]);
    if (size < 13) {
      problems.push(`${where} sets font-size: ${size}px (< 13px floor).`);
    }
  }
  if (/backdrop-filter\s*:/i.test(stripped)) {
    problems.push(`${where} uses backdrop-filter (glassmorphism is disallowed).`);
  }
  if (/(?:linear|radial|conic)-gradient\s*\(/i.test(stripped)) {
    problems.push(`${where} uses a CSS gradient (solid surfaces only).`);
  }
  for (const m of stripped.matchAll(/box-shadow\s*:\s*([^;}"']+)/gi)) {
    if (m[1].trim().toLowerCase() !== "none") {
      problems.push(`${where} uses box-shadow (${m[1].trim()}); use solid borders instead.`);
    }
  }
  for (const m of stripped.matchAll(/(?:^|[;{]\s*)opacity\s*:\s*(0?\.\d+)/gi)) {
    if (Number(m[1]) < 0.6) {
      problems.push(`${where} sets low opacity (${m[1]}). Keep visible text and panels full-contrast.`);
    }
  }
  for (const m of stripped.matchAll(/(?:^|[;{]\s*)color\s*:\s*([^;}"']+)/gi)) {
    const val = m[1].trim().toLowerCase();
    if (val === "gray" || val === "grey") {
      problems.push(`${where} sets faint text color "${val}". Use var(--ink) or a semantic ink token.`);
    } else if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(val) && isMidGreyHex(val)) {
      problems.push(`${where} sets mid-grey text color "${val}". Use var(--ink) or a semantic ink token.`);
    } else {
      const alpha = val.match(/^rgba\([^,]+,[^,]+,[^,]+,\s*(0?\.\d+)\s*\)$/);
      if (alpha && Number(alpha[1]) < 0.7) {
        problems.push(`${where} sets translucent text color "${val}". Use full-contrast ink.`);
      }
    }
  }
}

function checkSlidePreBlocks(slideHtml, slideLabel, problems) {
  // Track whether each <pre> sits inside a multi-column grid (.grid-2 / .grid-3 / .risk-layout).
  const tokenRe = /<(\/?)(div|section|pre)\b([^>]*)>/gi;
  const stack = [];
  let match;
  while ((match = tokenRe.exec(slideHtml)) !== null) {
    const isClose = match[1] === "/";
    const tag = match[2].toLowerCase();
    const attrs = match[3];
    if (!isClose && tag !== "pre") {
      const cls = getAttr(attrs, "class") ?? "";
      stack.push({ tag, multiCol: /\b(grid-2|grid-3|risk-layout)\b/.test(cls) });
    } else if (isClose && tag !== "pre") {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === tag) {
          stack.splice(i, 1);
          break;
        }
      }
    } else if (!isClose && tag === "pre") {
      const closeIdx = slideHtml.indexOf("</pre>", tokenRe.lastIndex);
      if (closeIdx === -1) break;
      const inMultiCol = stack.some((s) => s.multiCol);
      const maxCols = inMultiCol ? 62 : 92;
      const body = slideHtml.slice(tokenRe.lastIndex, closeIdx);
      const plain = decodeEntities(body.replace(/<[^>]+>/g, ""));
      const lines = plain.split(/\r?\n/);
      lines.forEach((line, lineIdx) => {
        if (line.length > maxCols) {
          problems.push(
            `${slideLabel} <pre> line ${lineIdx + 1} is ${line.length} chars (limit ${maxCols} for ${inMultiCol ? "multi-column" : "full-width"} code): "${line.trim().slice(0, 48)}..."`,
          );
        }
      });
      tokenRe.lastIndex = closeIdx + "</pre>".length;
    }
  }
}

function checkSlideSvgs(slideHtml, slideLabel, problems) {
  let svgCount = 0;
  for (const match of slideHtml.matchAll(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/gi)) {
    svgCount++;
    const svgAttrs = match[1];
    const body = match[2];
    const where = `${slideLabel} SVG #${svgCount}`;

    if (!getAttr(svgAttrs, "viewBox")) {
      problems.push(`${where} is missing a viewBox attribute.`);
    }
    if (!getAttr(svgAttrs, "aria-label") && !/<title\b[^>]*>[\s\S]*?<\/title>/i.test(body)) {
      problems.push(`${where} is missing an accessible label (aria-label or <title>).`);
    }

    const rects = [];
    for (const r of body.matchAll(/<rect\b([^>]*)\/?>/gi)) {
      const attrs = r[1];
      const w = Number(getAttr(attrs, "width") ?? 0);
      const h = Number(getAttr(attrs, "height") ?? 0);
      if (w > 0 && h > 0) {
        rects.push({
          x: Number(getAttr(attrs, "x") ?? 0),
          y: Number(getAttr(attrs, "y") ?? 0),
          w,
          h,
        });
      }
    }

    for (const t of body.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/gi)) {
      const attrs = t[1];
      const rawSize = getAttr(attrs, "font-size");
      const fs = rawSize !== null ? Number(rawSize) : 14;
      if (Number.isFinite(fs) && fs < 13) {
        problems.push(`${where} has <text font-size="${rawSize}"> (< 13px floor).`);
      }

      const fill = (getAttr(attrs, "fill") ?? "").trim().toLowerCase();
      if (fill === "gray" || fill === "grey" || (/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(fill) && isMidGreyHex(fill))) {
        problems.push(`${where} has low-contrast text fill="${fill}". Use var(--ink) or a semantic ink token.`);
      }

      const transform = getAttr(attrs, "transform") ?? "";
      if (/rotate/i.test(transform)) continue;

      const x = Number(getAttr(attrs, "x") ?? NaN);
      const y = Number(getAttr(attrs, "y") ?? NaN);
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;

      const text = decodeEntities(t[2].replace(/<[^>]+>/g, "")).trim();
      if (!text) continue;

      const enclosing = rects
        .filter((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h)
        .sort((a, b) => a.w * a.h - b.w * b.h)[0];
      if (!enclosing) continue;

      const isMono = /\bmono\b/.test(getAttr(attrs, "class") ?? "");
      const anchor = (getAttr(attrs, "text-anchor") ?? "start").toLowerCase();
      const estW = text.length * fs * (isMono ? 0.61 : 0.54);
      const left = anchor === "middle" ? x - estW / 2 : anchor === "end" ? x - estW : x;
      const right = left + estW;
      const leftPad = left - enclosing.x;
      const rightPad = enclosing.x + enclosing.w - right;

      if (leftPad < 4 || rightPad < 4) {
        problems.push(
          `${where} text "${text}" is likely too wide for its box (x=${enclosing.x}, width=${enclosing.w}, est=${Math.round(estW)}px). Shorten the label or widen the rect.`,
        );
      }
    }
  }
  return svgCount;
}

function validateSlides(slides, tabLabels, extraCss, problems) {
  if (slides.length === 0) {
    problems.push('No <section class="slide"> elements found.');
    return 0;
  }

  let totalTabChars = 0;
  tabLabels.forEach((label, i) => {
    if (!label.trim()) {
      problems.push(`Slide ${i + 1} has an empty tab label (add data-tab="Short Label").`);
    } else if (label.length > 22) {
      problems.push(`Slide ${i + 1} tab "${label}" is ${label.length} chars (keep <= 22 so the topbar stays one line).`);
    }
    totalTabChars += label.length;
  });
  if (totalTabChars > 110) {
    problems.push(
      `Combined tab labels are ${totalTabChars} chars (limit 110 at 1280px). Shorten tab names so the topbar does not wrap.`,
    );
  }

  if (extraCss.trim()) {
    checkStyleText(extraCss, "Custom <style>", problems);
  }

  let totalSvgs = 0;
  slides.forEach((slide, i) => {
    const label = `Slide ${i + 1}`;
    for (const st of slide.full.matchAll(/\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
      checkStyleText(st[1] ?? st[2] ?? "", `${label} inline style`, problems);
    }
    checkSlidePreBlocks(slide.inner, label, problems);
    totalSvgs += checkSlideSvgs(slide.inner, label, problems);
  });

  return totalSvgs;
}

function formatTabLabel(raw, index) {
  const trimmed = raw.trim();
  if (/^\d+\s+/.test(trimmed)) return trimmed;
  return `${index + 1} ${trimmed}`;
}

function runCheck(deckPath) {
  const raw = readFileSync(deckPath, "utf8");
  const problems = [];
  checkEncodingAndSelfContainment(raw, problems);

  const slides = extractSlides(raw);
  const navTabs = [...raw.matchAll(/<button\b[^>]*\bclass="[^"]*\bnav-btn\b[^"]*"[^>]*>([\s\S]*?)<\/button>/gi)].map(
    (m) => decodeEntities(m[1].replace(/<[^>]+>/g, "")).trim(),
  );

  if (navTabs.length !== slides.length) {
    problems.push(`Topbar has ${navTabs.length} nav tab(s) but deck has ${slides.length} slide(s).`);
  }

  const tabLabels = slides.map((slide, i) => navTabs[i] ?? getAttr(slide.attrs, "data-tab") ?? "");
  const styles = [...raw.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n\n");
  const totalSvgs = validateSlides(slides, tabLabels, styles, problems);

  if (problems.length) {
    console.error(`${deckPath} failed ${problems.length} check(s):`);
    for (const p of problems) console.error(`- ${p}`);
    process.exit(1);
  }
  console.log(`OK ${deckPath}: ${slides.length} slide(s), ${totalSvgs} SVG(s).`);
}

function runBuild(inputPath, outputPath, opts) {
  const raw = readFileSync(inputPath, "utf8");
  const problems = [];
  checkEncodingAndSelfContainment(raw, problems);

  if (/<script\b/i.test(raw)) {
    problems.push("Slides fragment contains <script>. Interactivity is provided by assets/shell.html.");
  }

  const extraStyles = [];
  for (const m of raw.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    extraStyles.push(m[1].trim());
  }
  const extraCss = extraStyles.join("\n\n");

  const meta = extractDeckMeta(raw);
  const slides = extractSlides(raw);
  const rawTabs = slides.map((s) => getAttr(s.attrs, "data-tab") ?? "");
  const formattedTabs = rawTabs.map((t, i) => (t.trim() ? formatTabLabel(t, i) : ""));

  const totalSvgs = validateSlides(slides, formattedTabs, extraCss, problems);

  if (problems.length) {
    console.error(`${inputPath} has ${problems.length} problem(s):`);
    for (const p of problems) console.error(`- ${p}`);
    process.exit(1);
  }

  const firstHeading = slides[0]?.inner.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const fallbackTitle = firstHeading
    ? decodeEntities(firstHeading[1].replace(/<span[^>]*class="[^"]*\bslide-num\b[^"]*"[^>]*>[\s\S]*?<\/span>/gi, "").replace(/<[^>]+>/g, "")).trim()
    : "Presentation";

  const title = opts.title ?? meta.title ?? meta.brand ?? fallbackTitle;
  const brand = opts.brand ?? meta.brand ?? title;

  const shellPath = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "shell.html");
  let html = readFileSync(shellPath, "utf8");

  const slideCountLabel = `01 / ${String(slides.length).padStart(2, "0")}`;
  const navHtml = formattedTabs
    .map(
      (label, i) =>
        `    <button class="nav-btn" role="tab" data-slide="${i}" aria-selected="${i === 0 ? "true" : "false"}">${escapeHtml(label)}</button>`,
    )
    .join("\n");

  const slidesHtml = slides
    .map((slide, i) => {
      let open = slide.openTag;
      const cls = (getAttr(slide.attrs, "class") ?? "slide")
        .split(/\s+/)
        .filter((c) => c && c !== "active");
      if (i === 0) cls.push("active");
      open = setOrAddAttr(open, "class", cls.join(" "));
      open = setOrAddAttr(open, "data-index", String(i));
      open = setOrAddAttr(open, "role", "tabpanel");
      return `  ${open}${slide.inner}</section>`;
    })
    .join("\n\n");

  const extraStyleBlock = extraCss ? `\n  /* Deck-specific rules */\n${extraCss}\n` : "";

  const replacements = {
    "<!--__TITLE__-->": escapeHtml(title),
    "<!--__EXTRA_STYLE__-->": extraStyleBlock,
    "<!--__BRAND__-->": escapeHtml(brand),
    "<!--__SLIDE_COUNT__-->": slideCountLabel,
    "<!--__NAV_TABS__-->": navHtml,
    "<!--__SLIDES__-->": slidesHtml,
  };

  for (const [marker, value] of Object.entries(replacements)) {
    if (!html.includes(marker)) {
      console.error(`assets/shell.html is missing marker ${marker}. Reinstall the skill.`);
      process.exit(1);
    }
    html = html.replace(marker, () => value);
  }

  writeFileSync(outputPath, html.replaceAll("\r\n", "\n"), "utf8");
  console.log(`Wrote ${outputPath}: ${slides.length} slide(s), ${totalSvgs} SVG(s).`);
}

const { positional, opts } = parseArgs(process.argv.slice(2));
if (opts.check) {
  if (positional.length !== 1) usageError("--check takes exactly one HTML file.");
  runCheck(positional[0]);
} else {
  if (positional.length !== 2) usageError("Expected <slides.html> <deck.html>.");
  runBuild(positional[0], positional[1], opts);
}
