import { execFileSync } from "node:child_process";

function sigKey(sym) {
  return JSON.stringify({ params: sym.params, returnType: sym.returnType });
}

function typeKey(t) {
  return JSON.stringify({ fields: t.fields, alias: t.alias });
}

/**
 * Parse git diff -U0 between baseRef and headRef to find exact touched line ranges in head.
 * Returns Map<relPosixPath, Array<[startLine, endLine]>>
 */
export function parseChangedLineRanges(repoDir, baseRef, headRef) {
  const rangesByFile = new Map();
  let out = "";
  try {
    out = execFileSync("git", ["diff", "-U0", "--no-color", `${baseRef}..${headRef}`], {
      cwd: repoDir,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    return rangesByFile;
  }

  let curFile = null;
  for (const line of out.split(/\r?\n/)) {
    if (line.startsWith("+++ b/")) {
      curFile = line.slice(6).replace(/\\/g, "/");
      if (!rangesByFile.has(curFile)) rangesByFile.set(curFile, []);
    } else if (curFile && line.startsWith("@@ ")) {
      // @@ -oldStart,oldCount +newStart,newCount @@
      const m = line.match(/\+(\d+)(?:,(\d+))?/);
      if (m) {
        const start = Number(m[1]);
        const count = m[2] === undefined ? 1 : Number(m[2]);
        const end = count === 0 ? start : start + count - 1;
        rangesByFile.get(curFile).push([start, end]);
      }
    }
  }
  return rangesByFile;
}

function overlaps(startLine, endLine, ranges) {
  if (!ranges || ranges.length === 0) return false;
  for (const [rStart, rEnd] of ranges) {
    if (rStart <= endLine && rEnd >= startLine) return true;
  }
  return false;
}

/**
 * Annotate `headOutline` with semantic PR diff status relative to `baseOutline` and git diff hunks:
 *   - file.change: "added" | "modified" | "removed" | "unchanged"
 *   - type.change: "added" | "changed" | "removed" | "unchanged"
 *   - class.change: "added" | "changed" | "removed" | "unchanged"
 *   - symbol.change: "added" | "signature" | "body" | "removed" | "unchanged"
 *   - call.change: "added" | "unchanged"
 */
export function annotateOutlineDiff(baseOutline, headOutline, changedRangesByFile, prMeta) {
  const baseFiles = new Map(baseOutline.files.map((f) => [f.file, f]));
  const baseSyms = baseOutline.symbols;
  const headFilesMap = new Map(headOutline.files.map((f) => [f.file, f]));

  for (const f of headOutline.files) {
    const bf = baseFiles.get(f.file);
    const fileRanges = changedRangesByFile.get(f.file) || [];

    if (!bf) {
      f.change = "added";
      for (const t of f.types) t.change = "added";
      for (const c of f.classes) {
        c.change = "added";
        for (const mid of c.memberIds) {
          const s = headOutline.symbols[mid];
          if (s) {
            s.change = "added";
            for (const call of s.calls) call.change = "added";
          }
        }
      }
      for (const fid of f.fnIds) {
        const s = headOutline.symbols[fid];
        if (s) {
          s.change = "added";
          for (const call of s.calls) call.change = "added";
        }
      }
      continue;
    }

    const baseTypeMap = new Map(bf.types.map((t) => [t.name, t]));
    const baseClassMap = new Map(bf.classes.map((c) => [c.name, c]));
    let anyChange = fileRanges.length > 0;

    const headTypeNames = new Set();
    for (const t of f.types) {
      headTypeNames.add(t.name);
      const bt = baseTypeMap.get(t.name);
      if (!bt) {
        t.change = "added";
        anyChange = true;
      } else if (typeKey(bt) !== typeKey(t)) {
        t.change = "changed";
        anyChange = true;
      } else {
        t.change = "unchanged";
      }
    }
    for (const bt of bf.types) {
      if (!headTypeNames.has(bt.name)) {
        f.types.push({ ...bt, change: "removed" });
        anyChange = true;
      }
    }

    function diffSym(s) {
      const bs = baseSyms[s.id];
      if (!bs) {
        s.change = "added";
        for (const call of s.calls) call.change = "added";
        anyChange = true;
        return;
      }
      const baseCallSet = new Set(bs.calls.map((c) => c.to));
      let callsChanged = bs.calls.length !== s.calls.length;
      for (const call of s.calls) {
        if (!baseCallSet.has(call.to)) {
          call.change = "added";
          callsChanged = true;
        } else {
          call.change = "unchanged";
        }
      }
      if (sigKey(bs) !== sigKey(s)) {
        s.change = "signature";
        anyChange = true;
      } else if (callsChanged || overlaps(s.line, s.endLine, fileRanges)) {
        s.change = "body";
        anyChange = true;
      } else {
        s.change = "unchanged";
      }
    }

    const headClassNames = new Set();
    for (const c of f.classes) {
      headClassNames.add(c.name);
      const bc = baseClassMap.get(c.name);
      for (const mid of c.memberIds) {
        const s = headOutline.symbols[mid];
        if (s) diffSym(s);
      }
      if (bc) {
        const headMembers = new Set(c.memberIds);
        for (const bmid of bc.memberIds) {
          if (!headMembers.has(bmid) && baseSyms[bmid]) {
            headOutline.symbols[bmid] = { ...baseSyms[bmid], calls: [], change: "removed" };
            c.memberIds.push(bmid);
            anyChange = true;
          }
        }
      }
      if (!bc) {
        c.change = "added";
        anyChange = true;
      } else if (c.memberIds.some((mid) => headOutline.symbols[mid]?.change && headOutline.symbols[mid].change !== "unchanged")) {
        c.change = "changed";
        anyChange = true;
      } else {
        c.change = "unchanged";
      }
    }
    for (const bc of bf.classes) {
      if (!headClassNames.has(bc.name)) {
        for (const bmid of bc.memberIds) {
          if (baseSyms[bmid]) headOutline.symbols[bmid] = { ...baseSyms[bmid], calls: [], change: "removed" };
        }
        f.classes.push({ ...bc, change: "removed" });
        anyChange = true;
      }
    }

    const headFnIds = new Set(f.fnIds);
    for (const fid of f.fnIds) {
      const s = headOutline.symbols[fid];
      if (s) diffSym(s);
    }
    for (const bfid of bf.fnIds) {
      if (!headFnIds.has(bfid) && baseSyms[bfid]) {
        headOutline.symbols[bfid] = { ...baseSyms[bfid], calls: [], change: "removed" };
        f.fnIds.push(bfid);
        anyChange = true;
      }
    }

    f.change = anyChange ? "modified" : "unchanged";
  }

  for (const bf of baseOutline.files) {
    if (!headFilesMap.has(bf.file)) {
      const removedFile = {
        ...bf,
        change: "removed",
        types: bf.types.map((t) => ({ ...t, change: "removed" })),
        classes: bf.classes.map((c) => ({ ...c, change: "removed" })),
      };
      for (const c of bf.classes) {
        for (const bmid of c.memberIds) {
          if (baseSyms[bmid]) headOutline.symbols[bmid] = { ...baseSyms[bmid], calls: [], change: "removed" };
        }
      }
      for (const bfid of bf.fnIds) {
        if (baseSyms[bfid]) headOutline.symbols[bfid] = { ...baseSyms[bfid], calls: [], change: "removed" };
      }
      headOutline.files.push(removedFile);
    }
  }

  headOutline.files.sort((a, b) => a.file.localeCompare(b.file));
  headOutline.pr = prMeta || null;
  return headOutline;
}
