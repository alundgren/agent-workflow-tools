import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const IGNORED_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  "out",
  ".next",
  ".turbo",
  "coverage",
  ".cache",
  ".vite",
  "tests",
  "__tests__",
  "__mocks__",
  "fixtures",
]);

export function loadTypeScript(searchRoots = [], explicitPath = process.env.PUBLIC_OUTLINE_TS) {
  const selfDir = path.dirname(fileURLToPath(import.meta.url));
  const tried = [];

  function tryRequire(anchorFile, spec) {
    try {
      const req = createRequire(anchorFile);
      const mod = req(spec);
      return mod?.default || mod;
    } catch {
      tried.push(`${spec} (from ${path.dirname(anchorFile)})`);
      return null;
    }
  }

  if (explicitPath) {
    const abs = path.resolve(explicitPath);
    const direct = tryRequire(path.join(selfDir, "package.json"), abs);
    if (direct) return direct;
    const fromDir = tryRequire(path.join(abs, "package.json"), "typescript");
    if (fromDir) return fromDir;
  }

  const anchors = [];
  for (const r of searchRoots) {
    if (r) anchors.push(path.join(path.resolve(r), "package.json"));
  }
  anchors.push(path.join(process.cwd(), "package.json"));
  anchors.push(path.join(selfDir, "package.json"));

  const seen = new Set();
  for (const anchor of anchors) {
    if (seen.has(anchor)) continue;
    seen.add(anchor);
    const loaded = tryRequire(anchor, "typescript");
    if (loaded) return loaded;
  }

  throw new Error(
    `Could not resolve the "typescript" package.\n` +
      `Run from a TypeScript workspace, pass --ts <path>, set PUBLIC_OUTLINE_TS, or install typescript.\n` +
      `Searched: ${tried.join(", ")}`,
  );
}

function relPosix(rootPath, absPath) {
  return path.relative(rootPath, absPath).replace(/\\/g, "/");
}

function readJsonSafe(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return null;
  }
}

export function readRepoName(rootPath) {
  const pkg = readJsonSafe(path.join(rootPath, "package.json"));
  if (pkg?.name) return String(pkg.name).replace(/^@[^/]+\//, "");
  return path.basename(rootPath);
}

function discoverWorkspacePackages(rootPath) {
  const found = [];
  function scan(dir, depth) {
    if (depth > 3) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const ent of entries) {
      if (!ent.isDirectory() || IGNORED_DIRS.has(ent.name) || ent.name.startsWith(".")) continue;
      const full = path.join(dir, ent.name);
      const pkgPath = path.join(full, "package.json");
      if (fs.existsSync(pkgPath)) {
        const pkg = readJsonSafe(pkgPath);
        if (pkg?.name) {
          found.push({
            name: String(pkg.name),
            rootDir: relPosix(rootPath, full),
            exports: pkg.exports || null,
            main: pkg.main || null,
          });
        }
      }
      scan(full, depth + 1);
    }
  }
  scan(rootPath, 0);
  return found;
}

function isTestOrConfigFile(relPath) {
  const base = path.posix.basename(relPath);
  if (/\.d\.ts$/.test(base)) return true;
  if (/(?:^|\.)(?:test|spec|stories|bench)\.tsx?$/.test(base)) return true;
  if (/^(?:vite|vitest|tsdown|tsup|rollup|webpack|eslint|prettier|tailwind|postcss|drizzle)\.config\./.test(base)) {
    return true;
  }
  return false;
}

function discoverSourceFiles(rootPath) {
  const files = [];
  function walk(dir) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const ent of entries) {
      if (ent.name.startsWith(".")) continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (IGNORED_DIRS.has(ent.name)) continue;
        walk(full);
      } else if (ent.isFile() && /\.(?:ts|tsx)$/.test(ent.name)) {
        const rel = relPosix(rootPath, full);
        if (!isTestOrConfigFile(rel)) files.push(full);
      }
    }
  }
  walk(rootPath);
  return files.sort();
}

function createWorkspaceResolver(rootPath, packages, sourceFileSet) {
  const pkgByName = new Map(packages.map((p) => [p.name, p]));
  const tsConfig = readJsonSafe(path.join(rootPath, "tsconfig.json"));
  const paths = tsConfig?.compilerOptions?.paths || {};

  function tryCandidate(relBase) {
    const clean = relBase.replace(/^\.\//, "").replace(/\\/g, "/");
    const stripped = clean.replace(/\.(?:js|jsx|mjs|cjs|ts|tsx)$/, "");
    const cands = [
      clean,
      `${stripped}.ts`,
      `${stripped}.tsx`,
      `${stripped}/index.ts`,
      `${stripped}/index.tsx`,
    ];
    for (const c of cands) {
      if (sourceFileSet.has(c)) return c;
    }
    return null;
  }

  function resolve(specifier, containingRel) {
    if (specifier.startsWith(".")) {
      const joined = path.posix.normalize(path.posix.join(path.posix.dirname(containingRel), specifier));
      return tryCandidate(joined);
    }

    for (const [pattern, targets] of Object.entries(paths)) {
      if (!Array.isArray(targets)) continue;
      if (pattern.includes("*")) {
        const [pre, post] = pattern.split("*");
        if (specifier.startsWith(pre) && specifier.endsWith(post)) {
          const mid = specifier.slice(pre.length, specifier.length - post.length);
          for (const t of targets) {
            const hit = tryCandidate(t.replace("*", mid));
            if (hit) return hit;
          }
        }
      } else if (specifier === pattern) {
        for (const t of targets) {
          const hit = tryCandidate(t);
          if (hit) return hit;
        }
      }
    }

    for (const [pkgName, pkg] of pkgByName) {
      if (specifier === pkgName) {
        const exp = typeof pkg.exports === "string"
          ? pkg.exports
          : pkg.exports?.["."]?.import || pkg.exports?.["."]?.default || pkg.exports?.["."] || pkg.main || "./src/index.ts";
        const resolved = tryCandidate(path.posix.join(pkg.rootDir, typeof exp === "string" ? exp : "./src/index.ts"));
        if (resolved) return resolved;
        return tryCandidate(path.posix.join(pkg.rootDir, "src/index.ts"));
      }
      if (specifier.startsWith(pkgName + "/")) {
        const sub = specifier.slice(pkgName.length + 1);
        const subKey = "./" + sub;
        const mapped = pkg.exports?.[subKey];
        if (typeof mapped === "string") {
          const hit = tryCandidate(path.posix.join(pkg.rootDir, mapped));
          if (hit) return hit;
        }
        const hit1 = tryCandidate(path.posix.join(pkg.rootDir, "src", sub));
        if (hit1) return hit1;
        const hit2 = tryCandidate(path.posix.join(pkg.rootDir, sub));
        if (hit2) return hit2;
      }
    }
    return null;
  }

  return { resolve };
}

function createRepoProgram(ts, rootPath, absFiles, resolver) {
  const compilerOptions = {
    target: ts.ScriptTarget.ESNext,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    allowJs: false,
    noEmit: true,
    skipLibCheck: true,
    skipDefaultLibCheck: true,
    strict: false,
  };
  const host = ts.createCompilerHost(compilerOptions, true);
  const origResolve = host.resolveModuleNames?.bind(host);
  host.resolveModuleNames = (moduleNames, containingFile, reused, redirected, opts) => {
    const containingRel = relPosix(rootPath, containingFile);
    return moduleNames.map((spec) => {
      const internal = resolver.resolve(spec, containingRel);
      if (internal) {
        const abs = path.join(rootPath, internal);
        return {
          resolvedFileName: abs,
          isExternalLibraryImport: false,
          extension: abs.endsWith(".tsx") ? ts.Extension.Tsx : ts.Extension.Ts,
        };
      }
      if (origResolve) {
        return origResolve([spec], containingFile, reused, redirected, opts)[0];
      }
      return undefined;
    });
  };
  return ts.createProgram(absFiles, compilerOptions, host);
}

function lineOf(sf, pos) {
  return sf.getLineAndCharacterOfPosition(pos).line + 1;
}

function cleanTypeText(str) {
  return str
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\/\/[^\n]*/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\|\s*/, "")
    .replace(/<\s*\|\s*/g, "<")
    .replace(/:\s*\|\s*/g, ": ");
}

export function extractOutline(rootPath, opts = {}) {
  const { repoNameOverride, tsPath } = typeof opts === "string" ? { repoNameOverride: opts } : opts;
  const absRoot = path.resolve(rootPath);
  const ts = opts.ts || loadTypeScript([absRoot], tsPath);

  function hasMod(node, kind) {
    if (!ts.canHaveModifiers(node)) return false;
    const mods = ts.getModifiers(node);
    return Boolean(mods && mods.some((m) => m.kind === kind));
  }

  function isExported(node) {
    return hasMod(node, ts.SyntaxKind.ExportKeyword);
  }

  function isPrivateOrProtected(node) {
    return hasMod(node, ts.SyntaxKind.PrivateKeyword) || hasMod(node, ts.SyntaxKind.ProtectedKeyword);
  }

  function isOptionalSchemaExpr(expr, sf) {
    if (!expr || !ts.isCallExpression(expr)) return false;
    const callee = cleanTypeText(expr.expression.getText(sf));
    return callee === "Schema.optional" || callee === "Schema.optionalKey" || callee === "S.optional";
  }

  function extractSchemaStructFields(objLit, sf) {
    const fields = [];
    for (const prop of objLit.properties) {
      if (ts.isPropertyAssignment(prop) && prop.name) {
        const opt = isOptionalSchemaExpr(prop.initializer, sf) ? "?" : "";
        fields.push({
          name: cleanTypeText(prop.name.getText(sf)) + opt,
          type: schemaExprToType(prop.initializer, sf),
        });
      } else if (ts.isShorthandPropertyAssignment(prop)) {
        fields.push({ name: prop.name.text, type: prop.name.text });
      }
    }
    return fields;
  }

  function schemaExprToType(expr, sf) {
    if (!expr) return "unknown";
    if (ts.isCallExpression(expr) && ts.isPropertyAccessExpression(expr.expression)) {
      const method = expr.expression.name.text;
      if (["pipe", "check", "annotations", "annotate", "brand"].includes(method)) {
        return schemaExprToType(expr.expression.expression, sf);
      }
    }
    if (ts.isPropertyAccessExpression(expr)) {
      const t = cleanTypeText(expr.getText(sf));
      if (t === "Schema.String" || t === "S.String") return "string";
      if (t === "Schema.Number" || t === "S.Number" || t === "Schema.Int" || t === "Schema.Finite") return "number";
      if (t === "Schema.Boolean" || t === "S.Boolean") return "boolean";
      if (t === "Schema.Unknown" || t === "S.Unknown") return "unknown";
      if (t === "Schema.Void" || t === "S.Void") return "void";
      if (t === "Schema.Null" || t === "S.Null") return "null";
      if (t === "Schema.Undefined" || t === "S.Undefined") return "undefined";
      return t.replace(/^(?:Schema|S)\./, "");
    }
    if (ts.isIdentifier(expr)) return expr.text;
    if (ts.isCallExpression(expr)) {
      const callee = cleanTypeText(expr.expression.getText(sf));
      const args = expr.arguments;
      if ((callee === "Schema.Literal" || callee === "Schema.Literals" || callee === "S.Literal") && args.length > 0) {
        return args.map((a) => cleanTypeText(a.getText(sf))).join(" | ");
      }
      if ((callee === "Schema.Array" || callee === "Schema.NonEmptyArray" || callee === "S.Array") && args[0]) {
        const inner = schemaExprToType(args[0], sf);
        return inner.includes(" ") ? `(${inner})[]` : `${inner}[]`;
      }
      if ((callee === "Schema.NullOr" || callee === "S.NullOr") && args[0]) {
        return `${schemaExprToType(args[0], sf)} | null`;
      }
      if ((callee === "Schema.UndefinedOr" || callee === "Schema.optional" || callee === "Schema.optionalKey") && args[0]) {
        return schemaExprToType(args[0], sf);
      }
      if ((callee === "Schema.Union" || callee === "S.Union") && args.length > 0) {
        const members = args.length === 1 && ts.isArrayLiteralExpression(args[0]) ? args[0].elements : args;
        return members.map((a) => schemaExprToType(a, sf)).join(" | ");
      }
      if ((callee === "Schema.Record" || callee === "S.Record") && args.length >= 2) {
        return `Record<${schemaExprToType(args[0], sf)}, ${schemaExprToType(args[1], sf)}>`;
      }
      if ((callee === "Schema.Struct" || callee === "S.Struct") && args[0] && ts.isObjectLiteralExpression(args[0])) {
        const flds = extractSchemaStructFields(args[0], sf);
        return `{ ${flds.map((f) => `${f.name}: ${f.type}`).join("; ")} }`;
      }
      if (callee.startsWith("Schema.") || callee.startsWith("S.")) {
        return callee.replace(/^(?:Schema|S)\./, "");
      }
    }
    return cleanTypeText(expr.getText(sf));
  }

  function unwrapCallableInit(expr) {
    if (!expr) return null;
    if (ts.isArrowFunction(expr) || ts.isFunctionExpression(expr)) return expr;
    if (ts.isParenthesizedExpression(expr) || ts.isAsExpression(expr) || ts.isSatisfiesExpression(expr)) {
      return unwrapCallableInit(expr.expression);
    }
    if (ts.isCallExpression(expr)) {
      const txt = expr.expression.getText();
      if (/(?:^|\.)(?:memo|forwardRef|gen|fn)$/.test(txt) && expr.arguments.length > 0) {
        for (const arg of expr.arguments) {
          const inner = unwrapCallableInit(arg);
          if (inner) return inner;
        }
      }
      if (ts.isCallExpression(expr.expression) && expr.arguments.length > 0) {
        const inner = unwrapCallableInit(expr.arguments[0]);
        if (inner) return inner;
      }
    }
    return null;
  }

  const packages = discoverWorkspacePackages(absRoot);
  const absFiles = discoverSourceFiles(absRoot);
  const relFiles = absFiles.map((f) => relPosix(absRoot, f));
  const sourceFileSet = new Set(relFiles);
  const resolver = createWorkspaceResolver(absRoot, packages, sourceFileSet);
  const program = createRepoProgram(ts, absRoot, absFiles, resolver);
  const checker = program.getTypeChecker();

  function extractParamsAndReturn(fnLike, sf) {
    const params = (fnLike.parameters || []).map((p) => {
      const isDestructured = ts.isObjectBindingPattern(p.name) || ts.isArrayBindingPattern(p.name);
      const rawName = isDestructured ? "" : cleanTypeText(p.name.getText(sf));
      const optional = Boolean(p.questionToken);
      const rest = Boolean(p.dotDotDotToken);
      let type = p.type ? cleanTypeText(p.type.getText(sf)) : "";
      if (!type) {
        try {
          const t = checker.getTypeAtLocation(p);
          const tsStr = cleanTypeText(checker.typeToString(t));
          if (tsStr && tsStr !== "any" && tsStr.length <= 120) type = tsStr;
        } catch {}
      }
      const finalName = !rawName && !type ? cleanTypeText(p.name.getText(sf)) : rawName;
      return { name: finalName, optional, rest, type };
    });

    let returnType = fnLike.type ? cleanTypeText(fnLike.type.getText(sf)) : "";
    if (!returnType && fnLike.body) {
      try {
        const sig = checker.getSignatureFromDeclaration(fnLike);
        if (sig) {
          const rt = cleanTypeText(checker.typeToString(sig.getReturnType()));
          if (rt && rt !== "any" && rt.length <= 90) returnType = rt;
        }
      } catch {}
    }
    return { params, returnType };
  }

  function extractTypeMembers(members, sf) {
    const fields = [];
    for (const m of members) {
      if (ts.isPropertySignature(m) && m.name) {
        fields.push({
          name: cleanTypeText(m.name.getText(sf)) + (m.questionToken ? "?" : ""),
          type: m.type ? cleanTypeText(m.type.getText(sf)) : "unknown",
        });
      } else if (ts.isMethodSignature(m) && m.name) {
        const { params, returnType } = extractParamsAndReturn(m, sf);
        const pStr = params.map((p) => `${p.rest ? "..." : ""}${p.name}${p.optional ? "?" : ""}${p.type ? ": " + p.type : ""}`).join(", ");
        fields.push({
          name: cleanTypeText(m.name.getText(sf)) + `(${pStr})`,
          type: returnType || "void",
        });
      } else if (ts.isIndexSignatureDeclaration(m)) {
        const p = m.parameters[0];
        const keyStr = p ? `[${cleanTypeText(p.getText(sf))}]` : "[key]";
        fields.push({
          name: keyStr,
          type: m.type ? cleanTypeText(m.type.getText(sf)) : "unknown",
        });
      }
    }
    return fields;
  }

  function extractTypeRecord(stmt, fileRel, sf) {
    const name = stmt.name.text;
    const line = lineOf(sf, stmt.getStart(sf));
    const endLine = lineOf(sf, stmt.getEnd());
    if (ts.isInterfaceDeclaration(stmt)) {
      return { id: `${fileRel}::type:${name}`, file: fileRel, name, kind: "interface", line, endLine, fields: extractTypeMembers(stmt.members, sf), alias: "" };
    }
    if (ts.isTypeAliasDeclaration(stmt)) {
      if (ts.isTypeLiteralNode(stmt.type)) {
        return { id: `${fileRel}::type:${name}`, file: fileRel, name, kind: "type", line, endLine, fields: extractTypeMembers(stmt.type.members, sf), alias: "" };
      }
      return { id: `${fileRel}::type:${name}`, file: fileRel, name, kind: "type", line, endLine, fields: [], alias: cleanTypeText(stmt.type.getText(sf)) };
    }
    if (ts.isEnumDeclaration(stmt)) {
      const fields = stmt.members.map((m) => ({
        name: cleanTypeText(m.name.getText(sf)),
        type: m.initializer ? cleanTypeText(m.initializer.getText(sf)) : "",
      }));
      return { id: `${fileRel}::type:${name}`, file: fileRel, name, kind: "enum", line, endLine, fields, alias: "" };
    }
    return null;
  }

  function collectNamedExportSet(sf) {
    const exported = new Set();
    for (const stmt of sf.statements) {
      if (ts.isExportDeclaration(stmt) && !stmt.moduleSpecifier && stmt.exportClause && ts.isNamedExports(stmt.exportClause)) {
        for (const el of stmt.exportClause.elements) {
          exported.add(el.propertyName ? el.propertyName.text : el.name.text);
        }
      }
      if (ts.isExportAssignment(stmt) && ts.isIdentifier(stmt.expression)) {
        exported.add(stmt.expression.text);
      }
    }
    return exported;
  }

  const sourceFilesByRel = new Map();
  for (let i = 0; i < absFiles.length; i++) {
    const sf = program.getSourceFile(absFiles[i]);
    if (sf) sourceFilesByRel.set(relFiles[i], sf);
  }

  const filesData = [];
  const callableById = new Map();
  const declNodeToCallableId = new Map();

  for (const [fileRel, sf] of sourceFilesByRel) {
    const namedExports = collectNamedExportSet(sf);
    const filePubFns = [];
    const filePubTypes = [];
    const fileClasses = [];

    function registerCallable(rec, declNodes) {
      callableById.set(rec.id, rec);
      for (const dn of declNodes) {
        if (dn) declNodeToCallableId.set(dn, rec.id);
      }
      if (rec.isPublic) filePubFns.push(rec);
    }

    for (const stmt of sf.statements) {
      if (ts.isInterfaceDeclaration(stmt) || ts.isTypeAliasDeclaration(stmt) || ts.isEnumDeclaration(stmt)) {
        const name = stmt.name.text;
        if (isExported(stmt) || namedExports.has(name)) {
          const rec = extractTypeRecord(stmt, fileRel, sf);
          if (rec) filePubTypes.push(rec);
        }
        continue;
      }

      if (ts.isFunctionDeclaration(stmt) && stmt.body) {
        const name = stmt.name ? stmt.name.text : "default";
        const pub = isExported(stmt) || namedExports.has(name);
        const { params, returnType } = extractParamsAndReturn(stmt, sf);
        registerCallable(
          {
            id: `${fileRel}::${name}`,
            file: fileRel,
            name,
            displayName: name,
            className: null,
            isPublic: pub,
            line: lineOf(sf, stmt.getStart(sf)),
            endLine: lineOf(sf, stmt.getEnd()),
            params,
            returnType,
            bodyNode: stmt.body,
            sf,
          },
          [stmt, stmt.name],
        );
        if (pub) {
          for (const innerStmt of stmt.body.statements) {
            if (ts.isReturnStatement(innerStmt) && innerStmt.expression && ts.isObjectLiteralExpression(innerStmt.expression)) {
              for (const prop of innerStmt.expression.properties) {
                if (ts.isMethodDeclaration(prop) && prop.body && prop.name) {
                  const mName = `${name}().${prop.name.getText(sf)}`;
                  const pr = extractParamsAndReturn(prop, sf);
                  registerCallable(
                    { id: `${fileRel}::${mName}`, file: fileRel, name: mName, displayName: mName, className: null, isPublic: true, line: lineOf(sf, prop.getStart(sf)), endLine: lineOf(sf, prop.getEnd()), params: pr.params, returnType: pr.returnType, bodyNode: prop.body, sf },
                    [prop, prop.name],
                  );
                } else if (ts.isPropertyAssignment(prop) && prop.name) {
                  const fnInit = unwrapCallableInit(prop.initializer);
                  if (fnInit && fnInit.body) {
                    const mName = `${name}().${prop.name.getText(sf)}`;
                    const pr = extractParamsAndReturn(fnInit, sf);
                    registerCallable(
                      { id: `${fileRel}::${mName}`, file: fileRel, name: mName, displayName: mName, className: null, isPublic: true, line: lineOf(sf, prop.getStart(sf)), endLine: lineOf(sf, prop.getEnd()), params: pr.params, returnType: pr.returnType, bodyNode: fnInit.body, sf },
                      [prop, prop.name, fnInit],
                    );
                  }
                }
              }
            }
          }
        }
        continue;
      }

      if (ts.isClassDeclaration(stmt) && stmt.name) {
        const clsName = stmt.name.text;
        const pub = isExported(stmt) || namedExports.has(clsName);
        const memberIds = [];
        for (const m of stmt.members) {
          if (ts.isConstructorDeclaration(m) && m.body) {
            const id = `${fileRel}::${clsName}.constructor`;
            const pr = extractParamsAndReturn(m, sf);
            registerCallable(
              { id, file: fileRel, name: `new ${clsName}`, displayName: `new ${clsName}`, className: pub ? clsName : null, isPublic: pub, line: lineOf(sf, m.getStart(sf)), endLine: lineOf(sf, m.getEnd()), params: pr.params, returnType: clsName, bodyNode: m.body, sf },
              [stmt, stmt.name, m],
            );
            if (pub) memberIds.push(id);
          } else if (ts.isMethodDeclaration(m) && m.body && m.name) {
            const shortM = m.name.getText(sf);
            const mName = `${clsName}.${shortM}`;
            const mPub = pub && !isPrivateOrProtected(m);
            const id = `${fileRel}::${mName}`;
            const pr = extractParamsAndReturn(m, sf);
            registerCallable(
              { id, file: fileRel, name: mName, displayName: shortM, className: mPub ? clsName : null, isPublic: mPub, line: lineOf(sf, m.getStart(sf)), endLine: lineOf(sf, m.getEnd()), params: pr.params, returnType: pr.returnType, bodyNode: m.body, sf },
              [m, m.name],
            );
            if (mPub) memberIds.push(id);
          } else if (ts.isPropertyDeclaration(m) && m.name && m.initializer) {
            const fnInit = unwrapCallableInit(m.initializer);
            if (fnInit && fnInit.body) {
              const shortM = m.name.getText(sf);
              const mName = `${clsName}.${shortM}`;
              const mPub = pub && !isPrivateOrProtected(m);
              const id = `${fileRel}::${mName}`;
              const pr = extractParamsAndReturn(fnInit, sf);
              registerCallable(
                { id, file: fileRel, name: mName, displayName: shortM, className: mPub ? clsName : null, isPublic: mPub, line: lineOf(sf, m.getStart(sf)), endLine: lineOf(sf, m.getEnd()), params: pr.params, returnType: pr.returnType, bodyNode: fnInit.body, sf },
                [m, m.name, fnInit],
              );
              if (mPub) memberIds.push(id);
            }
          }
        }
        if (pub) {
          fileClasses.push({ id: `${fileRel}::class:${clsName}`, file: fileRel, name: clsName, line: lineOf(sf, stmt.getStart(sf)), endLine: lineOf(sf, stmt.getEnd()), memberIds });
        }
        continue;
      }

      if (ts.isVariableStatement(stmt)) {
        const stmtExp = isExported(stmt);
        for (const decl of stmt.declarationList.declarations) {
          if (!ts.isIdentifier(decl.name)) continue;
          const name = decl.name.text;
          const pub = stmtExp || namedExports.has(name);
          const fnInit = unwrapCallableInit(decl.initializer);
          if (fnInit && fnInit.body) {
            const pr = extractParamsAndReturn(fnInit, sf);
            registerCallable(
              { id: `${fileRel}::${name}`, file: fileRel, name, displayName: name, className: null, isPublic: pub, line: lineOf(sf, decl.getStart(sf)), endLine: lineOf(sf, decl.getEnd()), params: pr.params, returnType: pr.returnType, bodyNode: fnInit.body, sf },
              [decl, decl.name, fnInit],
            );
          } else if (pub && decl.initializer) {
            const initText = cleanTypeText(decl.initializer.getText(sf));
            if (/^Schema\.|^S\./.test(initText)) {
              let cur = decl.initializer;
              while (ts.isCallExpression(cur) && ts.isPropertyAccessExpression(cur.expression) && ["pipe", "check", "annotations", "annotate", "brand"].includes(cur.expression.name.text)) {
                cur = cur.expression.expression;
              }
              if (ts.isCallExpression(cur) && /^(?:Schema|S)\.Struct$/.test(cleanTypeText(cur.expression.getText(sf))) && cur.arguments[0] && ts.isObjectLiteralExpression(cur.arguments[0])) {
                filePubTypes.push({
                  id: `${fileRel}::schema:${name}`,
                  file: fileRel,
                  name,
                  kind: "schema",
                  line: lineOf(sf, decl.getStart(sf)),
                  endLine: lineOf(sf, decl.getEnd()),
                  fields: extractSchemaStructFields(cur.arguments[0], sf),
                  alias: "",
                });
              } else {
                filePubTypes.push({
                  id: `${fileRel}::schema:${name}`,
                  file: fileRel,
                  name,
                  kind: "schema",
                  line: lineOf(sf, decl.getStart(sf)),
                  endLine: lineOf(sf, decl.getEnd()),
                  fields: [],
                  alias: schemaExprToType(decl.initializer, sf),
                });
              }
            }
          }
        }
      }
    }

    const schemaNames = new Set(filePubTypes.filter((t) => t.kind === "schema").map((t) => t.name));
    const dedupedTypes = filePubTypes.filter(
      (t) => !(t.kind === "type" && schemaNames.has(t.name) && /^typeof\s+\w+\.Type\b|^Schema\.Schema\.Type<typeof\s+\w+>$/.test(t.alias)),
    );

    filesData.push({
      file: fileRel,
      ext: path.posix.extname(fileRel),
      types: dedupedTypes,
      classes: fileClasses,
      pubFns: filePubFns,
    });
  }

  function resolveSymbolToCallableId(identNode) {
    if (!identNode) return null;
    try {
      let sym = checker.getSymbolAtLocation(identNode);
      if (!sym) return null;
      const seen = new Set();
      while (sym && (sym.flags & ts.SymbolFlags.Alias) && !seen.has(sym)) {
        seen.add(sym);
        try { sym = checker.getAliasedSymbol(sym); } catch { break; }
      }
      const decls = sym?.declarations || (sym?.valueDeclaration ? [sym.valueDeclaration] : []);
      for (const d of decls) {
        if (declNodeToCallableId.has(d)) return declNodeToCallableId.get(d);
        if (ts.isShorthandPropertyAssignment(d)) {
          const valSym = checker.getShorthandAssignmentValueSymbol(d);
          const vd = valSym?.valueDeclaration || valSym?.declarations?.[0];
          if (vd && declNodeToCallableId.has(vd)) return declNodeToCallableId.get(vd);
        }
      }
    } catch {
      return null;
    }
    return null;
  }

  const rawCalls = new Map();
  for (const rec of callableById.values()) {
    if (!rec.bodyNode) continue;
    const targets = new Map();
    const sf = rec.sf;
    function recordTarget(targetId, pos) {
      if (!targetId || targetId === rec.id) return;
      if (!targets.has(targetId)) targets.set(targetId, lineOf(sf, pos));
    }
    function walk(node) {
      if (ts.isCallExpression(node)) {
        const expr = node.expression;
        const targetNode = ts.isPropertyAccessExpression(expr) ? expr.name : ts.isIdentifier(expr) ? expr : null;
        if (targetNode) recordTarget(resolveSymbolToCallableId(targetNode), node.getStart(sf));
      } else if (ts.isNewExpression(node)) {
        const expr = node.expression;
        const targetNode = ts.isPropertyAccessExpression(expr) ? expr.name : ts.isIdentifier(expr) ? expr : null;
        if (targetNode) recordTarget(resolveSymbolToCallableId(targetNode), node.getStart(sf));
      } else if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName;
        if (/^[A-Z]/.test(tag.getText(sf))) {
          const targetNode = ts.isPropertyAccessExpression(tag) ? tag.name : tag;
          recordTarget(resolveSymbolToCallableId(targetNode), node.getStart(sf));
        }
      }
      ts.forEachChild(node, walk);
    }
    walk(rec.bodyNode);
    rawCalls.set(rec.id, targets);
  }

  // Collapse same-file private helpers transparently (downward calls only)
  const publicCalls = new Map();
  for (const rec of callableById.values()) {
    if (!rec.isPublic) continue;
    const found = new Map();
    const visitedPriv = new Set();
    const queue = [{ id: rec.id, rootLine: null }];
    while (queue.length > 0) {
      const cur = queue.shift();
      const edges = rawCalls.get(cur.id);
      if (!edges) continue;
      for (const [targetId, line] of edges) {
        if (targetId === rec.id) continue;
        const target = callableById.get(targetId);
        if (!target) continue;
        if (target.isPublic) {
          if (!found.has(targetId)) found.set(targetId, { to: targetId, line: cur.rootLine ?? line });
        } else if (target.file === rec.file && !visitedPriv.has(targetId)) {
          visitedPriv.add(targetId);
          queue.push({ id: targetId, rootLine: cur.rootLine ?? line });
        }
      }
    }
    publicCalls.set(rec.id, [...found.values()]);
  }

  const outFiles = [];
  const outSymbols = {};
  for (const fd of filesData) {
    if (fd.pubFns.length === 0 && fd.types.length === 0 && fd.classes.length === 0) continue;
    const topFnIds = [];
    for (const f of fd.pubFns) {
      outSymbols[f.id] = {
        id: f.id,
        file: f.file,
        name: f.name,
        displayName: f.displayName,
        className: f.className,
        line: f.line,
        endLine: f.endLine,
        params: f.params,
        returnType: f.returnType,
        calls: publicCalls.get(f.id) || [],
      };
      if (!f.className) topFnIds.push(f.id);
    }
    outFiles.push({
      file: fd.file,
      ext: fd.ext,
      types: fd.types,
      classes: fd.classes.map((c) => ({ ...c, memberIds: c.memberIds.filter((id) => Boolean(outSymbols[id])) })),
      fnIds: topFnIds,
    });
  }

  return {
    repoName: repoNameOverride || readRepoName(absRoot),
    files: outFiles.sort((a, b) => a.file.localeCompare(b.file)),
    symbols: outSymbols,
  };
}
