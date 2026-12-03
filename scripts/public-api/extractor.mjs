#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function normalize(value) {
  return value
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/(^|\s)\/\/[^\n]*/g, "$1")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}()[\],;:=<>|&?+*\/!-])\s*/g, "$1")
    .trim();
}

function normalizePath(value) {
  return value.split(path.sep).join("/");
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function packageVersion(packageRoot) {
  return readJson(path.join(packageRoot, "package.json")).version;
}

function loadTypeScript() {
  return createRequire(import.meta.url)("typescript");
}

function hasModifier(ts, node, kind) {
  return Boolean(node.modifiers?.some((modifier) => modifier.kind === kind));
}

function isPrivateClassMember(ts, node) {
  if (node.name && ts.isPrivateIdentifier(node.name)) return true;
  return hasModifier(ts, node, ts.SyntaxKind.PrivateKeyword);
}

function classMemberSignature(ts, member, sourceFile, printer) {
  if (isPrivateClassMember(ts, member)) return null;
  if (ts.isClassStaticBlockDeclaration?.(member)) return null;
  let updated = member;
  if (ts.isMethodDeclaration(member)) {
    updated = ts.factory.updateMethodDeclaration(
      member,
      member.modifiers,
      member.asteriskToken,
      member.name,
      member.questionToken,
      member.typeParameters,
      member.parameters,
      member.type,
      undefined,
    );
  } else if (ts.isConstructorDeclaration(member)) {
    updated = ts.factory.updateConstructorDeclaration(
      member,
      member.modifiers,
      member.parameters,
      undefined,
    );
  } else if (ts.isGetAccessorDeclaration(member)) {
    updated = ts.factory.updateGetAccessorDeclaration(
      member,
      member.modifiers,
      member.name,
      member.parameters,
      member.type,
      undefined,
    );
  } else if (ts.isSetAccessorDeclaration(member)) {
    updated = ts.factory.updateSetAccessorDeclaration(
      member,
      member.modifiers,
      member.name,
      member.parameters,
      undefined,
    );
  } else if (ts.isPropertyDeclaration(member)) {
    updated = ts.factory.updatePropertyDeclaration(
      member,
      member.modifiers,
      member.name,
      member.questionToken,
      member.type,
      undefined,
    );
  }
  return normalize(
    printer.printNode(ts.EmitHint.Unspecified, updated, sourceFile),
  );
}

function declarationSignature(ts, node, sourceFile, printer) {
  let updated = node;
  if (ts.isFunctionDeclaration(node)) {
    updated = ts.factory.updateFunctionDeclaration(
      node,
      node.modifiers,
      node.asteriskToken,
      node.name,
      node.typeParameters,
      node.parameters,
      node.type,
      undefined,
    );
  } else if (ts.isClassDeclaration(node)) {
    const members = node.members
      .map((member) => classMemberSignature(ts, member, sourceFile, printer))
      .filter(Boolean)
      .join(";");
    const header = normalize(
      printer.printNode(
        ts.EmitHint.Unspecified,
        ts.factory.updateClassDeclaration(
          node,
          node.modifiers,
          node.name,
          node.typeParameters,
          node.heritageClauses,
          [],
        ),
        sourceFile,
      ),
    ).replace(/\{\}$/, "");
    return `${header}{${members}}`;
  } else if (ts.isVariableStatement(node)) {
    const declarations = node.declarationList.declarations.map((decl) =>
      ts.factory.updateVariableDeclaration(
        decl,
        decl.name,
        decl.exclamationToken,
        decl.type,
        undefined,
      ),
    );
    const list = ts.factory.updateVariableDeclarationList(
      node.declarationList,
      declarations,
    );
    updated = ts.factory.updateVariableStatement(node, node.modifiers, list);
  }
  return normalize(
    printer.printNode(ts.EmitHint.Unspecified, updated, sourceFile),
  );
}

function declarationNames(ts, node) {
  if (ts.isVariableStatement(node)) {
    return node.declarationList.declarations
      .map((decl) => (ts.isIdentifier(decl.name) ? decl.name.text : null))
      .filter(Boolean);
  }
  if (
    ts.isFunctionDeclaration(node) ||
    ts.isClassDeclaration(node) ||
    ts.isInterfaceDeclaration(node) ||
    ts.isTypeAliasDeclaration(node) ||
    ts.isEnumDeclaration(node) ||
    ts.isModuleDeclaration(node)
  ) {
    return node.name && ts.isIdentifier(node.name) ? [node.name.text] : [];
  }
  return [];
}

function isGeneratedSourcePath(fromFile, candidate) {
  const relative = normalizePath(
    path.relative(path.dirname(fromFile), candidate),
  );
  return relative.split("/").includes("generated");
}

function resolveTsModule(fromFile, specifier, canonicalReexports) {
  // Only explicitly approved public entrypoints are followed across packages.
  // Do not resolve node_modules, private subpaths or arbitrary workspace aliases.
  if (!specifier.startsWith(".")) {
    const canonical = canonicalReexports.get(specifier);
    if (!canonical) return null;
    if (!fs.existsSync(canonical) || !fs.statSync(canonical).isFile())
      throw new Error(
        `canonical TypeScript API source does not exist: ${specifier}`,
      );
    return canonical;
  }
  const base = path.resolve(path.dirname(fromFile), specifier);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.mts`,
    path.join(base, "index.ts"),
    path.join(base, "index.tsx"),
  ];
  return (
    candidates.find(
      (candidate) =>
        !isGeneratedSourcePath(fromFile, candidate) &&
        fs.existsSync(candidate) &&
        fs.statSync(candidate).isFile(),
    ) ?? null
  );
}

function extractTypeScriptModule(file, ts, cache, canonicalReexports) {
  const absolute = path.resolve(file);
  if (cache.has(absolute)) return cache.get(absolute);
  const placeholder = { exports: new Map(), locals: new Map() };
  cache.set(absolute, placeholder);

  const source = fs.readFileSync(absolute, "utf8");
  const sourceFile = ts.createSourceFile(
    absolute,
    source,
    ts.ScriptTarget.Latest,
    true,
    absolute.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const printer = ts.createPrinter({
    removeComments: true,
    newLine: ts.NewLineKind.LineFeed,
  });
  const locals = new Map();

  for (const node of sourceFile.statements) {
    for (const name of declarationNames(ts, node)) {
      locals.set(name, {
        kind: ts.SyntaxKind[node.kind],
        signature: declarationSignature(ts, node, sourceFile, printer),
        source: normalizePath(absolute),
      });
    }
  }
  for (const node of sourceFile.statements) {
    if (
      !ts.isImportDeclaration(node) ||
      !node.importClause ||
      !ts.isStringLiteral(node.moduleSpecifier)
    )
      continue;
    const specifier = node.moduleSpecifier.text;
    const targetFile = resolveTsModule(absolute, specifier, canonicalReexports);
    const target = targetFile
      ? extractTypeScriptModule(targetFile, ts, cache, canonicalReexports)
      : null;
    const clause = node.importClause;
    if (clause.name) {
      locals.set(clause.name.text, {
        kind: "import",
        signature: `${specifier}#default`,
        source: normalizePath(targetFile ?? absolute),
      });
    }
    if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
      for (const element of clause.namedBindings.elements) {
        const sourceName = element.propertyName?.text ?? element.name.text;
        const localName = element.name.text;
        const record =
          target?.exports.get(sourceName) ?? target?.locals.get(sourceName);
        locals.set(
          localName,
          record ?? {
            kind: element.isTypeOnly
              ? "external-type-import"
              : "external-import",
            signature: `${specifier}#${sourceName}`,
            source: normalizePath(targetFile ?? absolute),
          },
        );
      }
    } else if (
      clause.namedBindings &&
      ts.isNamespaceImport(clause.namedBindings)
    ) {
      locals.set(clause.namedBindings.name.text, {
        kind: "namespace-import",
        signature: `${specifier}#*`,
        source: normalizePath(targetFile ?? absolute),
      });
    }
  }
  placeholder.locals = locals;

  function addExport(name, record) {
    if (!name) return;
    const normalized = {
      kind: record.kind ?? "unknown",
      signature: record.signature ?? "",
      source: normalizePath(record.source ?? absolute),
    };
    normalized.fingerprint = sha256(
      `${normalized.kind}\n${normalized.signature}`,
    );
    const existing = placeholder.exports.get(name);
    if (existing && existing.fingerprint !== normalized.fingerprint) {
      throw new Error(
        `conflicting TypeScript public export '${name}' in ${absolute}`,
      );
    }
    placeholder.exports.set(name, normalized);
  }

  for (const node of sourceFile.statements) {
    if (hasModifier(ts, node, ts.SyntaxKind.ExportKeyword)) {
      const names = declarationNames(ts, node);
      if (hasModifier(ts, node, ts.SyntaxKind.DefaultKeyword)) {
        const local = names.length > 0 ? locals.get(names[0]) : null;
        if (local) addExport("default", local);
      } else {
        for (const name of names) {
          const local = locals.get(name);
          if (local) addExport(name, local);
        }
      }
    }

    if (ts.isExportDeclaration(node)) {
      const specifier =
        node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)
          ? node.moduleSpecifier.text
          : null;
      const targetFile = specifier
        ? resolveTsModule(absolute, specifier, canonicalReexports)
        : null;
      const target = targetFile
        ? extractTypeScriptModule(targetFile, ts, cache, canonicalReexports)
        : null;

      if (!node.exportClause) {
        if (target) {
          for (const [name, record] of target.exports) {
            if (name !== "default") addExport(name, record);
          }
        } else if (specifier) {
          addExport(`*:${specifier}`, {
            kind: "external-star",
            signature: `export*from:${specifier}`,
            source: absolute,
          });
        }
        continue;
      }

      if (ts.isNamespaceExport(node.exportClause)) {
        const name = node.exportClause.name.text;
        addExport(name, {
          kind: "namespace-export",
          signature: `namespace:${specifier ?? "local"}`,
          source: targetFile ?? absolute,
        });
        continue;
      }

      for (const element of node.exportClause.elements) {
        const sourceName = element.propertyName?.text ?? element.name.text;
        const exportName = element.name.text;
        if (target) {
          const record =
            target.exports.get(sourceName) ?? target.locals.get(sourceName);
          if (!record)
            throw new Error(
              `cannot resolve '${sourceName}' re-exported by ${absolute}`,
            );
          addExport(exportName, record);
        } else if (specifier) {
          addExport(exportName, {
            kind: element.isTypeOnly
              ? "external-type-reexport"
              : "external-reexport",
            signature: `${element.isTypeOnly ? "type:" : ""}${specifier}#${sourceName}`,
            source: absolute,
          });
        } else {
          const record = locals.get(sourceName);
          if (!record)
            throw new Error(
              `cannot resolve local export '${sourceName}' in ${absolute}`,
            );
          addExport(exportName, record);
        }
      }
    }

    if (ts.isExportAssignment(node)) {
      addExport("default", {
        kind: "default-export",
        signature: normalize(
          printer.printNode(
            ts.EmitHint.Unspecified,
            node.expression,
            sourceFile,
          ),
        ),
        source: absolute,
      });
    }
  }

  return placeholder;
}

function sortObject(value) {
  if (Array.isArray(value)) return value.map(sortObject);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, sortObject(value[key])]),
  );
}

function relativeSource(logicalSource, record) {
  return { ...record, source: normalizePath(logicalSource(record.source)) };
}

function mapToSortedObject(logicalSource, map) {
  return Object.fromEntries(
    [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, record]) => [name, relativeSource(logicalSource, record)]),
  );
}

export function buildPublicApiSurface(root) {
  const policy = readJson(path.join(root, "release/ui-package-policy.json"));
  const ts = loadTypeScript();
  const resolveSource = (logicalPath) => {
    if (
      typeof logicalPath !== "string" ||
      path.isAbsolute(logicalPath) ||
      logicalPath.split(/[\\/]/).includes("..")
    )
      throw new Error(`Public API source escapes its package: ${logicalPath}`);
    return path.join(root, logicalPath);
  };
  const logicalSource = (absolutePath) =>
    normalizePath(path.relative(root, absolutePath));
  const publicEntries = Object.entries(policy.packages).map(
    ([name, entry]) => ({ name, ...entry }),
  );
  const output = {
    schemaVersion: 2,
    generator: "plugmatica-source-surface-v2",
    npm: {},
    crates: {},
  };
  {
    const canonicalReexports = new Map();
    const canonicalPackages = policy.canonicalTypeScriptReexports ?? [];
    if (
      !Array.isArray(canonicalPackages) ||
      new Set(canonicalPackages).size !== canonicalPackages.length
    )
      throw new Error(
        "canonicalTypeScriptReexports must be a unique array of public package names",
      );
    for (const name of canonicalPackages) {
      const entry = publicEntries.find((item) => item.name === name);
      if (!entry || !Object.keys(entry.apiEntryPoints ?? {}).length)
        throw new Error(
          `canonical TypeScript re-export owner is not a public library: ${name}`,
        );
      for (const [publicPath, sourcePath] of Object.entries(
        entry.apiEntryPoints,
      )) {
        if (publicPath !== "." && !publicPath.startsWith("./"))
          throw new Error(
            `invalid canonical public entrypoint: ${name}/${publicPath}`,
          );
        if (
          sourcePath.split(/[\\/]/).includes("..") ||
          path.isAbsolute(sourcePath)
        )
          throw new Error(
            `canonical public source escapes its package: ${name}`,
          );
        const specifier =
          name + (publicPath === "." ? "" : publicPath.slice(1));
        canonicalReexports.set(
          specifier,
          resolveSource(`${entry.path}/${sourcePath}`),
        );
      }
    }
    const tsCache = new Map();
    for (const entry of publicEntries) {
      const apiEntryPoints = entry.apiEntryPoints ?? {};
      const cliOnly = entry.apiSurface === "cli-only";
      if (Object.keys(apiEntryPoints).length === 0 && !cliOnly) {
        throw new Error(
          `${entry.name}: release policy is missing apiEntryPoints (use apiSurface='cli-only' only for packages that intentionally expose no library API)`,
        );
      }
      if (cliOnly && Object.keys(apiEntryPoints).length !== 0) {
        throw new Error(
          `${entry.name}: apiSurface='cli-only' packages must not declare apiEntryPoints`,
        );
      }
      if (cliOnly) continue;
      const entryPoints = {};
      for (const [publicPath, sourcePath] of Object.entries(apiEntryPoints)) {
        const source = resolveSource(`${entry.path}/${sourcePath}`);
        if (!fs.existsSync(source))
          throw new Error(
            `${entry.name}: public API source does not exist: ${sourcePath}`,
          );
        const module = extractTypeScriptModule(
          source,
          ts,
          tsCache,
          canonicalReexports,
        );
        entryPoints[publicPath] = {
          source: normalizePath(sourcePath),
          symbols: mapToSortedObject(logicalSource, module.exports),
        };
      }
      output.npm[entry.name] = {
        version: packageVersion(resolveSource(entry.path)),
        entryPoints: sortObject(entryPoints),
      };
    }
  }

  return sortObject(output);
}

export function surfaceDigest(surface) {
  return sha256(`${JSON.stringify(sortObject(surface))}\n`);
}
