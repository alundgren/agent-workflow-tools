function safeJson(d) {
  return JSON.stringify(d).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

function escapeHtml(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const CSS = `
:root {
  --bg: #0d1526;
  --bar: #121d33;
  --hover: #192744;
  --active: #1a2947;
  --border: #253759;
  --name: #f5efe2;
  --param: #e8d8b5;
  --type: #7cc7e8;
  --folder: #e3b968;
  --file-ref: #bab4f2;
  --added: #7ed49b;
  --changed: #e3b968;
  --removed: #f08c84;
  --font-ui: "IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, "Cascadia Code", "SFMono-Regular", Menlo, Consolas, monospace;
}

* { box-sizing: border-box; }
html, body {
  margin: 0; padding: 0; width: 100%; height: 100%;
  background: var(--bg); color: var(--name);
  font-family: var(--font-ui); font-size: 14px; line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
#app { display: flex; flex-direction: column; width: 100%; height: 100vh; overflow: hidden; }

.topbar {
  display: flex; align-items: center; gap: 12px;
  height: 50px; padding: 0 20px;
  background: var(--bar); border-bottom: 1px solid var(--border); flex-shrink: 0;
}
.brand {
  margin: 0; font-size: 15px; font-weight: 600; color: var(--name);
  white-space: nowrap; cursor: pointer;
}
.brand:hover { color: var(--folder); }
.pr-link {
  color: var(--type); font-size: 13.5px; font-weight: 500;
  text-decoration: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 320px;
}
.pr-link:hover { text-decoration: underline; }
.search {
  width: 280px; max-width: 32vw; height: 32px; padding: 0 11px;
  background: var(--bg); color: var(--name);
  border: 1px solid var(--border); border-radius: 3px;
  font-family: var(--font-mono); font-size: 13px;
}
.search::placeholder { color: var(--file-ref); }
.search:focus { outline: none; border-color: var(--type); }
.seg { display: inline-flex; border: 1px solid var(--border); border-radius: 3px; overflow: hidden; height: 32px; flex-shrink: 0; }
.seg button, .btn {
  appearance: none; border: none; background: var(--bg); color: var(--param);
  padding: 0 11px; font-family: var(--font-ui); font-size: 13px; font-weight: 500;
  cursor: pointer; white-space: nowrap;
}
.seg button { border-right: 1px solid var(--border); }
.seg button:last-child { border-right: none; }
.seg button:hover, .btn:hover { background: var(--hover); color: var(--name); }
.seg button.active { background: var(--active); color: var(--name); font-weight: 600; }
.btn { border: 1px solid var(--border); border-radius: 3px; height: 32px; color: var(--name); flex-shrink: 0; }
.btn.toggle { color: var(--param); }
.btn.toggle.active { background: var(--active); border-color: var(--folder); color: var(--name); font-weight: 600; }
.btn:disabled { opacity: 0.35; cursor: default; }
.spacer { flex: 1; }
.bar-group { display: inline-flex; align-items: center; gap: 8px; flex-shrink: 0; }
.bar-sep { width: 1px; height: 20px; background: var(--border); margin: 0 8px; flex-shrink: 0; }
.hidden { display: none !important; }

.crumbs {
  display: flex; align-items: center; flex-wrap: wrap; gap: 6px;
  padding: 8px 20px;
  background: var(--bar); border-bottom: 1px solid var(--border);
  font-family: var(--font-mono); font-size: 13px; flex-shrink: 0;
}
.crumb {
  appearance: none; border: none; background: transparent; padding: 2px 5px;
  color: var(--folder); font-family: inherit; font-size: inherit; cursor: pointer; border-radius: 2px;
}
.crumb:hover { background: var(--hover); color: var(--name); text-decoration: underline; }
.crumb.current { color: var(--name); font-weight: 600; cursor: default; }
.crumb.current:hover { background: transparent; text-decoration: none; }
.crumb-sep { color: var(--file-ref); user-select: none; }

.canvas { flex: 1; overflow: auto; padding: 20px 28px 64px; }
.sheet { max-width: 1180px; margin: 0 auto; }

.branch { margin-left: 24px; }

.row {
  display: flex; align-items: flex-start; gap: 7px;
  padding: 4px 8px;
  border-radius: 3px;
  font-family: var(--font-mono); font-size: 13.5px; line-height: 1.55;
}
.row:hover { background: var(--hover); }
.row.last-active, .type-block.last-active { background: var(--active); }

/* 1-char diff sign gutter (only rendered in PR/diff mode) */
.diff-mark {
  display: inline-flex; align-items: center; justify-content: center;
  width: 14px; height: 21px; flex-shrink: 0;
  font-family: var(--font-mono); font-size: 13px; font-weight: 700; user-select: none;
}
.diff-mark.added { color: var(--added); }
.diff-mark.changed, .diff-mark.modified, .diff-mark.signature, .diff-mark.body { color: var(--changed); }
.diff-mark.removed { color: var(--removed); }

.chev {
  display: inline-flex; align-items: center; justify-content: center;
  width: 18px; height: 21px; flex-shrink: 0;
  border: none; background: transparent; color: var(--folder);
  cursor: pointer; padding: 0; font-size: 13px; user-select: none;
}
.chev:hover { color: var(--name); }
.chev.empty { visibility: hidden; pointer-events: none; }

.row-content {
  flex: 1; min-width: 0;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.toggle-label { cursor: pointer; }
.folder-name { color: var(--folder); font-weight: 600; }
.file-name { color: var(--name); font-weight: 600; }
.file-row.open { margin-top: 8px; }
.class-name { color: var(--name); font-weight: 600; }

.sym-name { color: var(--name); font-weight: 600; cursor: pointer; }
.sym-name.leaf { cursor: default; }
.sym-link { color: var(--name); font-weight: 600; cursor: pointer; text-decoration: underline; text-decoration-color: var(--type); text-underline-offset: 3px; }
.sym-link:hover { color: var(--type); }
.removed-text { text-decoration: line-through; opacity: 0.85; }
.punc { color: var(--param); }
.pname { color: var(--param); }
.tname { color: var(--type); }
.type-title { color: var(--name); font-weight: 600; }
.origin { color: var(--file-ref); margin-left: 12px; font-size: 12.5px; white-space: nowrap; }
.cycle { color: var(--removed); margin-left: 10px; font-size: 12.5px; font-weight: 600; }

.type-block {
  padding: 4px 8px;
  border-radius: 3px;
  font-family: var(--font-mono); font-size: 13.5px; line-height: 1.55;
}
.type-block:hover { background: var(--hover); }
.type-fields { margin-left: 34px; }
.show-marks .type-fields { margin-left: 55px; }
.type-field {
  font-family: var(--font-mono); font-size: 13px; line-height: 1.55;
  padding: 1px 0; word-break: break-word;
}
.type-close {
  margin-left: 25px;
  font-family: var(--font-mono); font-size: 13.5px; color: var(--param);
}
.show-marks .type-close { margin-left: 46px; }
`;

const APP_JS = `
(function () {
  "use strict";
  const D = window.__OUTLINE__;
  const hasDiff = Boolean(D.pr || D.files.some(f => f.change && f.change !== "unchanged"));
  const fileByPath = new Map(D.files.map(f => [f.file, f]));
  const classById = new Map();
  for (const f of D.files) {
    for (const c of f.classes) classById.set(c.id, c);
  }

  const esc = (s) => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

  // Short display path for callee origin
  function shortFile(p) {
    return p
      .replace(/^apps\\/([^/]+)\\/src\\//, "$1/")
      .replace(/^apps\\//, "")
      .replace(/^packages\\/([^/]+)\\/src\\//, "$1/")
      .replace(/^packages\\//, "pkg/")
      .replace(/^src\\//, "");
  }

  function diffMarkHtml(change) {
    if (!hasDiff || !state.markChanges) return "";
    if (!change || change === "unchanged") return '<span class="diff-mark"></span>';
    if (change === "added") return '<span class="diff-mark added" title="Added in PR">+</span>';
    if (change === "removed") return '<span class="diff-mark removed" title="Removed in PR">−</span>';
    const tip = change === "signature" ? "Signature changed" : change === "body" ? "Implementation changed" : "Changed in PR";
    return \`<span class="diff-mark \${esc(change)}" title="\${esc(tip)}">~</span>\`;
  }

  function buildFolderTree(files) {
    const root = { name: "", path: "", dirs: new Map(), files: [], change: "unchanged" };
    for (const f of files) {
      const parts = f.file.split("/");
      let cur = root;
      for (let i = 0; i < parts.length - 1; i++) {
        const seg = parts[i];
        if (!cur.dirs.has(seg)) {
          cur.dirs.set(seg, { name: seg, path: cur.path ? cur.path + "/" + seg : seg, dirs: new Map(), files: [], change: "unchanged" });
        }
        cur = cur.dirs.get(seg);
      }
      cur.files.push(f);
    }
    function propagateAndCompact(node) {
      let hasAdded = false, hasModified = false, hasRemoved = false, hasUnchanged = false;
      for (const [, child] of [...node.dirs.entries()]) {
        propagateAndCompact(child);
        while (child.files.length === 0 && child.dirs.size === 1) {
          const [, only] = [...child.dirs.entries()][0];
          child.name = child.name + "/" + only.name;
          child.path = only.path;
          child.dirs = only.dirs;
          child.files = only.files;
          child.change = only.change;
        }
        if (child.change === "added") hasAdded = true;
        else if (child.change === "removed") hasRemoved = true;
        else if (child.change === "modified") hasModified = true;
        else hasUnchanged = true;
      }
      for (const f of node.files) {
        if (f.change === "added") hasAdded = true;
        else if (f.change === "removed") hasRemoved = true;
        else if (f.change === "modified") hasModified = true;
        else hasUnchanged = true;
      }
      if (hasModified || (hasAdded && hasUnchanged) || (hasRemoved && hasUnchanged) || (hasAdded && hasRemoved)) {
        node.change = "modified";
      } else if (hasAdded) {
        node.change = "added";
      } else if (hasRemoved) {
        node.change = "removed";
      } else {
        node.change = "unchanged";
      }
    }
    propagateAndCompact(root);
    return root;
  }

  function findFolderNode(tree, targetPath) {
    if (!targetPath) return tree;
    function walk(node) {
      for (const child of node.dirs.values()) {
        if (child.path === targetPath) return child;
        if (targetPath.startsWith(child.path + "/")) return walk(child);
      }
      return null;
    }
    return walk(tree);
  }

  function renderTypeExprHtml(expr) {
    if (!expr) return "";
    const s = String(expr);
    let out = "";
    let i = 0;
    const n = s.length;
    while (i < n) {
      const ch = s[i];
      if (ch === '"' || ch === "'") {
        const q = ch;
        let j = i + 1;
        while (j < n && s[j] !== q) {
          if (s[j] === "\\\\") j++;
          j++;
        }
        if (j < n) j++;
        out += \`<span class="tname">\${esc(s.slice(i, j))}</span>\`;
        i = j;
        continue;
      }
      if (/[A-Za-z_$]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_$.]/.test(s[j])) j++;
        const word = s.slice(i, j);
        let k = j;
        while (k < n && s[k] === " ") k++;
        let isPropOrParam = false;
        if (s[k] === "?") {
          let k2 = k + 1;
          while (k2 < n && s[k2] === " ") k2++;
          if (s[k2] === ":" && s[k2 + 1] !== ":") isPropOrParam = true;
        } else if (s[k] === ":" && s[k + 1] !== ":") {
          isPropOrParam = true;
        }
        if (word === "readonly" || word === "typeof" || word === "keyof" || word === "infer" || word === "extends") {
          out += \`<span class="punc">\${esc(word)}</span>\`;
        } else if (isPropOrParam) {
          out += \`<span class="pname">\${esc(word)}</span>\`;
        } else {
          out += \`<span class="tname">\${esc(word)}</span>\`;
        }
        i = j;
        continue;
      }
      if (/[0-9]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[0-9._]/.test(s[j])) j++;
        out += \`<span class="tname">\${esc(s.slice(i, j))}</span>\`;
        i = j;
        continue;
      }
      let j = i + 1;
      while (j < n && !/[A-Za-z0-9_$"'']/.test(s[j])) j++;
      out += \`<span class="punc">\${esc(s.slice(i, j))}</span>\`;
      i = j;
    }
    return out;
  }

  function renderSignatureHtml(params, returnType) {
    const pHtml = (params || []).map(p => {
      if (!p.name && p.type) return renderTypeExprHtml(p.type);
      const prefix = (p.rest ? "..." : "") + p.name + (p.optional ? "?" : "");
      if (p.type) {
        return \`<span class="pname">\${esc(prefix)}</span><span class="punc">: </span>\${renderTypeExprHtml(p.type)}\`;
      }
      return \`<span class="pname">\${esc(prefix)}</span>\`;
    }).join('<span class="punc">, </span>');
    const retHtml = returnType ? \`<span class="punc">: </span>\${renderTypeExprHtml(returnType)}\` : "";
    return \`<span class="punc">(</span>\${pHtml}<span class="punc">)</span>\${retHtml}\`;
  }

  const hasTsx = D.files.some(f => f.ext === ".tsx");
  const changedFilePaths = D.files
    .filter(f => f.change && f.change !== "unchanged")
    .map(f => f.file);

  const state = {
    query: "",
    ext: "all",
    markChanges: hasDiff,
    changeCursor: -1,
    focus: null, // null | { kind: "folder"|"file"|"class"|"sym", id: string }
    openFolders: new Set(),
    openFiles: new Set(),
    openClasses: new Set(),
    expandedNodes: new Set(),
    openTypes: new Set(),
    lastRowKey: null,
    history: [],
  };

  function snapshotPos() {
    return {
      focus: state.focus ? { ...state.focus } : null,
      lastRowKey: state.lastRowKey,
      query: state.query,
      scrollTop: document.getElementById("canvas")?.scrollTop ?? 0,
    };
  }

  function openAncestorsOfPaths(filePaths) {
    const activeTree = buildFolderTree(filterFiles());
    function walk(node, target) {
      for (const child of node.dirs.values()) {
        if (target.startsWith(child.path + "/")) {
          state.openFolders.add(child.path);
          walk(child, target);
          break;
        }
      }
    }
    for (const p of filePaths) walk(activeTree, p);
  }

  // Initial state: hash focus or clean PR/repo landing
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const hashFocus = hash.get("focus");
  if (hashFocus) {
    const [kind, ...rest] = hashFocus.split(":");
    const id = rest.join(":");
    if (kind === "sym" && D.symbols[id]) {
      state.focus = { kind: "sym", id };
      state.expandedNodes.add("fn:" + id);
      state.lastRowKey = "sym:" + id;
    } else if (kind === "file" && fileByPath.has(id)) {
      state.focus = { kind: "file", id };
      state.openFiles.add(id);
      fileByPath.get(id).classes.forEach(c => state.openClasses.add(c.id));
    } else if (kind === "folder") {
      state.focus = { kind: "folder", id };
    }
  } else if (hasDiff && changedFilePaths.length > 0) {
    // Expand ONLY folders leading to changed files; untouched folders stay collapsed
    openAncestorsOfPaths(changedFilePaths);
    const firstIdx = changedFilePaths.findIndex(p => !/(?:^|\\/)index\\.tsx?$/.test(p));
    const idx = firstIdx >= 0 ? firstIdx : 0;
    const firstFile = fileByPath.get(changedFilePaths[idx]);
    if (firstFile) {
      state.changeCursor = idx;
      state.openFiles.add(firstFile.file);
      firstFile.classes.forEach(c => state.openClasses.add(c.id));
      state.lastRowKey = "file:" + firstFile.file;
    }
  } else if (D.files[0]) {
    openAncestorsOfPaths([D.files[0].file]);
    state.openFiles.add(D.files[0].file);
    D.files[0].classes.forEach(c => state.openClasses.add(c.id));
  }

  function stepChange(delta) {
    const list = changedFilePaths.filter(p => state.ext === "all" || p.endsWith(state.ext));
    if (list.length === 0) return;
    if (state.focus) {
      state.history.push(snapshotPos());
      state.focus = null;
    }
    state.query = "";
    const curFile = state.lastRowKey?.startsWith("file:") ? state.lastRowKey.slice(5) : null;
    const curIdx = curFile ? list.indexOf(curFile) : state.changeCursor;
    const nextIdx = curIdx < 0
      ? (delta > 0 ? 0 : list.length - 1)
      : (curIdx + delta + list.length) % list.length;
    state.changeCursor = nextIdx;
    const targetPath = list[nextIdx];
    openAncestorsOfPaths([targetPath]);
    state.openFiles.add(targetPath);
    const f = fileByPath.get(targetPath);
    if (f) f.classes.forEach(c => state.openClasses.add(c.id));
    state.lastRowKey = "file:" + targetPath;
    render();
    const row = document.querySelector(\`[data-act="toggle-file"][data-id="\${CSS.escape(targetPath)}"]\`)?.closest(".row");
    if (row) row.scrollIntoView({ block: "center", behavior: "instant" });
  }

  function setFocus(nextFocus, recordHistory = true) {
    if (recordHistory) state.history.push(snapshotPos());
    state.focus = nextFocus;
    state.query = "";
    state.lastRowKey = nextFocus ? \`\${nextFocus.kind}:\${nextFocus.id}\` : null;
    if (nextFocus) {
      if (nextFocus.kind === "file") {
        state.openFiles.add(nextFocus.id);
        const f = fileByPath.get(nextFocus.id);
        if (f) f.classes.forEach(c => state.openClasses.add(c.id));
      } else if (nextFocus.kind === "class") {
        state.openClasses.add(nextFocus.id);
      } else if (nextFocus.kind === "sym") {
        state.expandedNodes.add("fn:" + nextFocus.id);
      }
    }
    render();
    const canvas = document.getElementById("canvas");
    if (canvas) canvas.scrollTop = 0;
  }

  function filterFiles() {
    const q = state.query.trim().toLowerCase();
    return D.files.filter(f => {
      if (state.ext !== "all" && f.ext !== state.ext) return false;
      if (!q) return true;
      if (f.file.toLowerCase().includes(q)) return true;
      if (f.types.some(t => t.name.toLowerCase().includes(q) || t.alias.toLowerCase().includes(q) || t.fields.some(fd => fd.name.toLowerCase().includes(q) || fd.type.toLowerCase().includes(q)))) return true;
      if (f.classes.some(c => c.name.toLowerCase().includes(q) || c.memberIds.some(id => D.symbols[id]?.name.toLowerCase().includes(q)))) return true;
      if (f.fnIds.some(id => D.symbols[id]?.name.toLowerCase().includes(q))) return true;
      return false;
    });
  }

  function renderType(t) {
    const isSmallFields = t.fields.length > 0 && t.fields.length <= 4;
    const isLargeFields = t.fields.length > 4;
    const remCls = t.change === "removed" ? "removed-text" : "";

    if (isSmallFields) {
      return \`<div class="type-block">
        <div class="row" style="padding:0">
          \${diffMarkHtml(t.change)}
          <span class="chev empty">▸</span>
          <div class="row-content"><span class="type-title \${remCls}">\${esc(t.name)}</span><span class="punc"> = {</span></div>
        </div>
        <div class="type-fields">
          \${t.fields.map(fd => \`<div class="type-field"><span class="pname">\${esc(fd.name)}</span>\${fd.type ? \`<span class="punc">: </span>\${renderTypeExprHtml(fd.type)}\` : ""}</div>\`).join("")}
        </div>
        <div class="type-close">}</div>
      </div>\`;
    }

    if (isLargeFields) {
      const isOpen = state.openTypes.has(t.id);
      const rKey = "type:" + t.id;
      const la = state.lastRowKey === rKey ? "last-active" : "";
      if (isOpen) {
        return \`<div class="type-block \${la}">
          <div class="row" style="padding:0">
            \${diffMarkHtml(t.change)}
            <button class="chev" data-act="toggle-type" data-id="\${esc(t.id)}" data-rkey="\${esc(rKey)}" aria-label="Collapse type">▾</button>
            <div class="row-content"><span class="type-title toggle-label \${remCls}" data-act="toggle-type" data-id="\${esc(t.id)}" data-rkey="\${esc(rKey)}">\${esc(t.name)}</span><span class="punc"> = {</span></div>
          </div>
          <div class="type-fields">
            \${t.fields.map(fd => \`<div class="type-field"><span class="pname">\${esc(fd.name)}</span>\${fd.type ? \`<span class="punc">: </span>\${renderTypeExprHtml(fd.type)}\` : ""}</div>\`).join("")}
          </div>
          <div class="type-close">}</div>
        </div>\`;
      }
      const preview = t.fields.slice(0, 4).map(fd => \`<span class="pname">\${esc(fd.name)}</span>\`).join('<span class="punc">, </span>');
      return \`<div class="row \${la}">
        \${diffMarkHtml(t.change)}
        <button class="chev" data-act="toggle-type" data-id="\${esc(t.id)}" data-rkey="\${esc(rKey)}" aria-label="Expand type">▸</button>
        <div class="row-content"><span class="type-title toggle-label \${remCls}" data-act="toggle-type" data-id="\${esc(t.id)}" data-rkey="\${esc(rKey)}">\${esc(t.name)}</span><span class="punc"> = { </span>\${preview}<span class="punc">, … }</span></div>
      </div>\`;
    }

    const isLongAlias = t.alias.length > 150;
    if (!isLongAlias) {
      return \`<div class="row">
        \${diffMarkHtml(t.change)}
        <span class="chev empty">▸</span>
        <div class="row-content"><span class="type-title \${remCls}">\${esc(t.name)}</span><span class="punc"> = </span>\${renderTypeExprHtml(t.alias)}</div>
      </div>\`;
    }
    const isOpen = state.openTypes.has(t.id);
    const rKey = "type:" + t.id;
    const la = state.lastRowKey === rKey ? "last-active" : "";
    const shown = isOpen ? t.alias : t.alias.slice(0, 120) + "…";
    return \`<div class="row \${la}">
      \${diffMarkHtml(t.change)}
      <button class="chev" data-act="toggle-type" data-id="\${esc(t.id)}" data-rkey="\${esc(rKey)}" aria-label="Expand type">\${isOpen ? "▾" : "▸"}</button>
      <div class="row-content"><span class="type-title toggle-label \${remCls}" data-act="toggle-type" data-id="\${esc(t.id)}" data-rkey="\${esc(rKey)}">\${esc(t.name)}</span><span class="punc"> = </span>\${renderTypeExprHtml(shown)}</div>
    </div>\`;
  }

  // Note: expanded call trees ALWAYS show ALL public callees (including unchanged ones in other files)
  // so PR filtering never breaks call-graph exploration.
  function renderCallList(symId, pathKey, ancestors) {
    const sym = D.symbols[symId];
    if (!sym) return "";
    const items = sym.calls.filter(c => {
      const t = D.symbols[c.to];
      if (!t) return false;
      if (state.ext !== "all" && !t.file.endsWith(state.ext)) return false;
      return true;
    });
    if (items.length === 0) return "";

    return items.map(c => {
      const target = D.symbols[c.to];
      const childKey = pathKey + ">" + c.to;
      const isCycle = ancestors.has(c.to);
      const canExpand = !isCycle && target.calls.length > 0;
      const isOpen = canExpand && state.expandedNodes.has(childKey);
      const sameFile = target.file === sym.file;
      const rKey = "node:" + childKey;
      const la = state.lastRowKey === rKey ? "last-active" : "";
      const edgeMark = c.change === "added" ? "added" : (target.change && target.change !== "unchanged" ? target.change : "unchanged");

      let nested = "";
      if (isOpen) {
        const nextAnc = new Set(ancestors);
        nextAnc.add(c.to);
        nested = \`<div class="branch">\${renderCallList(c.to, childKey, nextAnc)}</div>\`;
      }

      return \`<div>
        <div class="row \${la}">
          \${diffMarkHtml(edgeMark)}
          <button class="chev \${canExpand ? "" : "empty"}" data-act="toggle-node" data-id="\${esc(childKey)}" data-rkey="\${esc(rKey)}" aria-label="Expand calls">\${isOpen ? "▾" : "▸"}</button>
          <div class="row-content">
            <span class="sym-link" data-act="focus" data-kind="sym" data-id="\${esc(target.id)}" title="Focus \${esc(target.name)}">\${esc(target.name)}</span>\${renderSignatureHtml(target.params, target.returnType)}\${sameFile ? "" : \`<span class="origin">\${esc(shortFile(target.file))}</span>\`}\${isCycle ? '<span class="cycle">↺ cycle</span>' : ""}
          </div>
        </div>
        \${nested}
      </div>\`;
    }).join("");
  }

  function renderSymbol(symId, useShortDisplay, isRootFocus = false) {
    const s = D.symbols[symId];
    if (!s) return "";
    const fnKey = "fn:" + s.id;
    const rKey = "node:" + fnKey;
    const canExpand = s.calls.length > 0;
    const isOpen = canExpand && state.expandedNodes.has(fnKey);
    const isLa = state.lastRowKey === rKey || state.lastRowKey === "sym:" + s.id;
    const label = useShortDisplay ? s.displayName : s.name;
    const remCls = s.change === "removed" ? "removed-text" : "";
    const modAttrs = isRootFocus ? "" : \`data-mod-kind="sym" data-mod-id="\${esc(s.id)}"\`;
    const toggleAttrs = canExpand ? \`data-act="toggle-node" data-id="\${esc(fnKey)}" data-rkey="\${esc(rKey)}"\` : "";

    return \`<div>
      <div class="row \${isLa ? "last-active" : ""}" data-sym-row="\${esc(s.id)}">
        \${diffMarkHtml(s.change)}
        <button class="chev \${canExpand ? "" : "empty"}" data-act="toggle-node" data-id="\${esc(fnKey)}" data-rkey="\${esc(rKey)}" aria-label="Expand calls">\${isOpen ? "▾" : "▸"}</button>
        <div class="row-content">
          <span class="sym-name \${canExpand ? "" : "leaf"} \${remCls}" \${toggleAttrs} \${modAttrs}>\${esc(label)}</span>\${renderSignatureHtml(s.params, s.returnType)}
        </div>
      </div>
      \${isOpen ? \`<div class="branch">\${renderCallList(s.id, fnKey, new Set([s.id]))}</div>\` : ""}
    </div>\`;
  }

  function renderClass(c, q, isRootFocus = false) {
    const members = c.memberIds
      .map(id => D.symbols[id])
      .filter(Boolean)
      .filter(s => !q || s.name.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || c.file.toLowerCase().includes(q));
    const canExpand = members.length > 0;
    const isOpen = canExpand && (Boolean(q) || state.openClasses.has(c.id));
    const rKey = "class:" + c.id;
    const la = state.lastRowKey === rKey ? "last-active" : "";
    const remCls = c.change === "removed" ? "removed-text" : "";
    const modAttrs = isRootFocus ? "" : \`data-mod-kind="class" data-mod-id="\${esc(c.id)}"\`;
    return \`<div>
      <div class="row \${la}">
        \${diffMarkHtml(c.change)}
        <button class="chev \${canExpand ? "" : "empty"}" data-act="toggle-class" data-id="\${esc(c.id)}" data-rkey="\${esc(rKey)}" aria-label="Expand class">\${isOpen ? "▾" : "▸"}</button>
        <div class="row-content"><span class="class-name toggle-label \${remCls}" data-act="toggle-class" data-id="\${esc(c.id)}" data-rkey="\${esc(rKey)}" \${modAttrs}>\${esc(c.name)}</span></div>
      </div>
      \${isOpen ? \`<div class="branch">\${members.map(m => renderSymbol(m.id, true, false)).join("")}</div>\` : ""}
    </div>\`;
  }

  function renderFileBody(f, q) {
    const fileMatch = q && f.file.toLowerCase().includes(q);
    const types = q && !fileMatch
      ? f.types.filter(t => t.name.toLowerCase().includes(q) || t.alias.toLowerCase().includes(q) || t.fields.some(fd => fd.name.toLowerCase().includes(q) || fd.type.toLowerCase().includes(q)))
      : f.types;
    const classes = q && !fileMatch
      ? f.classes.filter(c => c.name.toLowerCase().includes(q) || c.memberIds.some(id => D.symbols[id]?.name.toLowerCase().includes(q)))
      : f.classes;
    const fns = f.fnIds
      .map(id => D.symbols[id])
      .filter(Boolean)
      .filter(s => !q || fileMatch || s.name.toLowerCase().includes(q));

    return [
      types.map(renderType).join(""),
      classes.map(c => renderClass(c, fileMatch ? "" : q, false)).join(""),
      fns.map(s => renderSymbol(s.id, false, false)).join(""),
    ].join("");
  }

  function renderFolderTree(node, q, forceOpen) {
    const dirs = [...node.dirs.values()].sort((a, b) => a.name.localeCompare(b.name));
    const files = node.files.slice().sort((a, b) => a.file.localeCompare(b.file));
    let out = "";
    for (const d of dirs) {
      const isOpen = forceOpen || state.openFolders.has(d.path);
      const rKey = "folder:" + d.path;
      const la = state.lastRowKey === rKey ? "last-active" : "";
      out += \`<div>
        <div class="row \${la}">
          \${diffMarkHtml(d.change)}
          <button class="chev" data-act="toggle-folder" data-id="\${esc(d.path)}" data-rkey="\${esc(rKey)}" aria-label="Expand folder">\${isOpen ? "▾" : "▸"}</button>
          <div class="row-content"><span class="folder-name toggle-label" data-act="toggle-folder" data-id="\${esc(d.path)}" data-rkey="\${esc(rKey)}" data-mod-kind="folder" data-mod-id="\${esc(d.path)}">\${esc(d.name)}/</span></div>
        </div>
        \${isOpen ? \`<div class="branch">\${renderFolderTree(d, q, forceOpen)}</div>\` : ""}
      </div>\`;
    }
    for (const f of files) {
      const isOpen = forceOpen || state.openFiles.has(f.file);
      const base = f.file.split("/").pop();
      const rKey = "file:" + f.file;
      const la = state.lastRowKey === rKey ? "last-active" : "";
      const remCls = f.change === "removed" ? "removed-text" : "";
      out += \`<div>
        <div class="row file-row \${isOpen ? "open" : ""} \${la}">
          \${diffMarkHtml(f.change)}
          <button class="chev" data-act="toggle-file" data-id="\${esc(f.file)}" data-rkey="\${esc(rKey)}" aria-label="Expand file">\${isOpen ? "▾" : "▸"}</button>
          <div class="row-content"><span class="file-name toggle-label \${remCls}" data-act="toggle-file" data-id="\${esc(f.file)}" data-rkey="\${esc(rKey)}" data-mod-kind="file" data-mod-id="\${esc(f.file)}">\${esc(base)}</span></div>
        </div>
        \${isOpen ? \`<div class="branch">\${renderFileBody(f, q)}</div>\` : ""}
      </div>\`;
    }
    return out;
  }

  function buildBreadcrumbs(fullTree) {
    if (!state.focus) return [];
    const crumbs = [{ label: D.repoName, kind: "root", id: "" }];

    function pushFolderAncestors(fileOrFolderPath, includeSelfFolder) {
      let cur = fullTree;
      while (cur) {
        let matched = null;
        for (const child of cur.dirs.values()) {
          if (includeSelfFolder && child.path === fileOrFolderPath) {
            crumbs.push({ label: child.name, kind: "folder", id: child.path });
            return;
          }
          if (fileOrFolderPath.startsWith(child.path + "/")) {
            crumbs.push({ label: child.name, kind: "folder", id: child.path });
            matched = child;
            break;
          }
        }
        cur = matched;
      }
    }

    const f = state.focus;
    if (f.kind === "folder") {
      pushFolderAncestors(f.id, true);
    } else if (f.kind === "file") {
      pushFolderAncestors(f.id, false);
      crumbs.push({ label: f.id.split("/").pop(), kind: "file", id: f.id });
    } else if (f.kind === "class") {
      const cls = classById.get(f.id);
      if (cls) {
        pushFolderAncestors(cls.file, false);
        crumbs.push({ label: cls.file.split("/").pop(), kind: "file", id: cls.file });
        crumbs.push({ label: cls.name, kind: "class", id: cls.id });
      }
    } else if (f.kind === "sym") {
      const sym = D.symbols[f.id];
      if (sym) {
        pushFolderAncestors(sym.file, false);
        crumbs.push({ label: sym.file.split("/").pop(), kind: "file", id: sym.file });
        if (sym.className) {
          crumbs.push({ label: sym.className, kind: "class", id: sym.file + "::class:" + sym.className });
        }
        crumbs.push({ label: sym.displayName, kind: "sym", id: sym.id });
      }
    }
    return crumbs;
  }

  const app = document.getElementById("app");
  if (state.markChanges) app.classList.add("show-marks");

  const prHtml = D.pr
    ? (D.pr.url
        ? \`<a class="pr-link" href="\${esc(D.pr.url)}" target="_blank" rel="noreferrer" title="\${esc(D.pr.title)}">\${esc(D.pr.label)}</a>\`
        : \`<span class="pr-link">\${esc(D.pr.label)}</span>\`)
    : "";

  const diffControlsHtml = hasDiff
    ? \`<div class="bar-group">
         <div id="change-nav" class="seg" role="group" aria-label="Jump between changes">
           <button data-act="prev-change" title="Previous changed file ([)">Prev</button>
           <button data-act="next-change" title="Next changed file (])">Next change</button>
         </div>
         <button id="btn-marks" class="btn toggle" data-act="toggle-marks" aria-pressed="true">Mark changes</button>
       </div>\`
    : "";

  const extToggleHtml = hasTsx
    ? \`<div class="seg" role="group" aria-label="File type">
        <button data-act="ext" data-id="all" class="active">All</button>
        <button data-act="ext" data-id=".ts">.ts</button>
        <button data-act="ext" data-id=".tsx">.tsx</button>
      </div>\`
    : "";

  const rightControls = [extToggleHtml, diffControlsHtml].filter(Boolean);
  const rightBarHtml = rightControls.length > 0
    ? \`\${rightControls.join('<span class="bar-sep" aria-hidden="true"></span>')}<span class="bar-sep" aria-hidden="true"></span>\`
    : "";

  app.innerHTML = \`
    <header class="topbar">
      <h1 class="brand" data-act="focus" data-kind="root" data-id="" title="Return to repo root">\${esc(D.repoName)}</h1>
      \${prHtml}
      <input id="search-box" class="search" type="text" placeholder="Search names, types, files…" value="" />
      <button id="btn-back" class="btn" data-act="back" disabled>← Back</button>
      <div class="spacer"></div>
      \${rightBarHtml}
      <button class="btn" data-act="collapse">Collapse all</button>
    </header>
    <div id="crumbs-slot"></div>
    <main id="canvas" class="canvas">
      <div id="sheet" class="sheet"></div>
    </main>
  \`;

  const searchInput = document.getElementById("search-box");
  searchInput.addEventListener("input", (ev) => {
    state.query = ev.target.value;
    render();
  });

  function render() {
    const filtered = filterFiles();
    const tree = buildFolderTree(filtered);
    const fullTree = buildFolderTree(D.files);
    const q = state.query.trim().toLowerCase();
    const forceOpen = q.length >= 2;

    app.classList.toggle("show-marks", state.markChanges);
    if (searchInput.value !== state.query) searchInput.value = state.query;
    app.querySelectorAll('[data-act="ext"]').forEach(b => b.classList.toggle("active", b.dataset.id === state.ext));
    const marksBtn = document.getElementById("btn-marks");
    if (marksBtn) {
      marksBtn.classList.toggle("active", state.markChanges);
      marksBtn.setAttribute("aria-pressed", String(state.markChanges));
    }
    const changeNav = document.getElementById("change-nav");
    if (changeNav) {
      changeNav.classList.toggle("hidden", !state.markChanges);
    }
    const backBtn = document.getElementById("btn-back");
    if (backBtn) backBtn.disabled = state.history.length === 0;

    const crumbs = state.focus && !q ? buildBreadcrumbs(fullTree) : [];
    const crumbsSlot = document.getElementById("crumbs-slot");
    crumbsSlot.innerHTML = crumbs.length > 0
      ? \`<nav class="crumbs" aria-label="Focused path">\${crumbs.map((c, idx) => {
          const isLast = idx === crumbs.length - 1;
          const sep = idx > 0 ? '<span class="crumb-sep">/</span>' : "";
          return \`\${sep}<button class="crumb \${isLast ? "current" : ""}" data-act="focus" data-kind="\${esc(c.kind)}" data-id="\${esc(c.id)}" \${isLast ? "disabled" : ""}>\${esc(c.label)}</button>\`;
        }).join("")}</nav>\`
      : "";

    let mainHtml = "";
    if (!q && state.focus) {
      const fc = state.focus;
      if (fc.kind === "folder") {
        const node = findFolderNode(tree, fc.id) || findFolderNode(fullTree, fc.id);
        mainHtml = node ? renderFolderTree(node, "", false) : "";
      } else if (fc.kind === "file") {
        const fileObj = fileByPath.get(fc.id);
        mainHtml = fileObj ? renderFileBody(fileObj, "") : "";
      } else if (fc.kind === "class") {
        const cls = classById.get(fc.id);
        mainHtml = cls ? renderClass(cls, "", true) : "";
      } else if (fc.kind === "sym") {
        mainHtml = renderSymbol(fc.id, false, true);
      }
    } else {
      mainHtml = renderFolderTree(tree, q, forceOpen);
    }

    document.getElementById("sheet").innerHTML = mainHtml;
  }

  // Single delegated click handler:
  // - Ctrl+click (Windows/Linux) or Cmd+click (macOS) on any name hoists/focuses that subtree
  // - Plain click on chevron or declaration name expands/collapses in place (scroll pinned)
  // - Plain click on underlined callee focuses that callee
  app.addEventListener("click", (ev) => {
    if (ev.ctrlKey || ev.metaKey) {
      const modEl = ev.target.closest("[data-mod-kind]");
      if (modEl) {
        ev.preventDefault();
        setFocus({ kind: modEl.dataset.modKind, id: modEl.dataset.modId }, true);
        return;
      }
    }
    const el = ev.target.closest("[data-act]");
    if (!el || el.disabled) return;
    const act = el.dataset.act;
    const id = el.dataset.id || "";
    const rkey = el.dataset.rkey || null;

    if (act === "toggle-folder") {
      state.lastRowKey = rkey;
      if (state.openFolders.has(id)) state.openFolders.delete(id); else state.openFolders.add(id);
      render();
    } else if (act === "toggle-file") {
      state.lastRowKey = rkey;
      if (state.openFiles.has(id)) state.openFiles.delete(id); else state.openFiles.add(id);
      render();
    } else if (act === "toggle-class") {
      state.lastRowKey = rkey;
      if (state.openClasses.has(id)) state.openClasses.delete(id); else state.openClasses.add(id);
      render();
    } else if (act === "toggle-type") {
      state.lastRowKey = rkey;
      if (state.openTypes.has(id)) state.openTypes.delete(id); else state.openTypes.add(id);
      render();
    } else if (act === "toggle-node") {
      state.lastRowKey = rkey;
      if (state.expandedNodes.has(id)) state.expandedNodes.delete(id); else state.expandedNodes.add(id);
      render();
    } else if (act === "focus") {
      const kind = el.dataset.kind;
      if (kind === "root") setFocus(null, true);
      else setFocus({ kind, id }, true);
    } else if (act === "toggle-marks") {
      state.markChanges = !state.markChanges;
      render();
    } else if (act === "next-change") {
      stepChange(1);
    } else if (act === "prev-change") {
      stepChange(-1);
    } else if (act === "ext") {
      state.ext = id;
      render();
    } else if (act === "back") {
      const prev = state.history.pop();
      if (!prev) return;
      state.focus = prev.focus;
      state.lastRowKey = prev.lastRowKey;
      state.query = prev.query;
      render();
      const canvas = document.getElementById("canvas");
      if (canvas) canvas.scrollTop = prev.scrollTop ?? 0;
    } else if (act === "collapse") {
      state.focus = null;
      state.openFolders.clear();
      state.openFiles.clear();
      state.openClasses.clear();
      state.expandedNodes.clear();
      state.openTypes.clear();
      state.lastRowKey = null;
      render();
      const canvas = document.getElementById("canvas");
      if (canvas) canvas.scrollTop = 0;
    }
  });

  window.addEventListener("keydown", (ev) => {
    const inSearch = document.activeElement?.id === "search-box";
    if (ev.key === "/" && !inSearch) {
      ev.preventDefault();
      document.getElementById("search-box")?.focus();
    } else if (ev.key === "]" && !inSearch && hasDiff && state.markChanges) {
      ev.preventDefault();
      stepChange(1);
    } else if (ev.key === "[" && !inSearch && hasDiff && state.markChanges) {
      ev.preventDefault();
      stepChange(-1);
    } else if (ev.key === "Escape") {
      if (state.query) {
        state.query = "";
        render();
      } else if (state.focus) {
        const crumbs = buildBreadcrumbs(buildFolderTree(D.files));
        const parent = crumbs.length >= 2 ? crumbs[crumbs.length - 2] : null;
        if (!parent || parent.kind === "root") setFocus(null, true);
        else setFocus({ kind: parent.kind, id: parent.id }, true);
      }
    } else if (ev.altKey && ev.key === "ArrowLeft" && state.history.length) {
      ev.preventDefault();
      const btn = document.getElementById("btn-back");
      if (btn && !btn.disabled) btn.click();
    }
  });

  render();
})();
`;

// Fail fast at build time if inline viewer JS ever has a syntax error
new Function(APP_JS);

export function renderOutlineHtml(outline) {
  const title = outline.pr
    ? `${outline.repoName} ${outline.pr.label} — Public Outline`
    : `${outline.repoName} — Public Outline`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<style>${CSS}</style>
</head>
<body>
<div id="app"></div>
<script>window.__OUTLINE__ = ${safeJson(outline)};</script>
<script>${APP_JS}</script>
</body>
</html>`;
}
