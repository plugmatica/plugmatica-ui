// Private workshop projection of the real public TypeScript declarations.
// No Docgen/Controls context and no dependency on the Docs checkout. This is
// a local reference, not the released TypeDoc developer API index.
import assert from "node:assert/strict";
import path from "node:path";
import { createRequire } from "node:module";
import { sourceEntries } from "./source-entries.mjs";

const posix = (value) => value.split(path.sep).join("/");
export function collectApiReferences(
  base,
  groups,
  ts = createRequire(import.meta.url)("typescript"),
) {
  const configFile = ts.readConfigFile(
    path.join(base, "tsconfig.storybook.json"),
    ts.sys.readFile,
  );
  assert(!configFile.error, "Cannot read workshop TypeScript configuration");
  const config = ts.parseJsonConfigFileContent(configFile.config, ts.sys, base);
  const entries = [...new Set(groups.map((group) => group.entry))];
  const files = entries.map((entry) => path.join(base, sourceEntries[entry]));
  const program = ts.createProgram(files, config.options);
  const checker = program.getTypeChecker();
  const unalias = (symbol) =>
    symbol.flags & ts.SymbolFlags.Alias
      ? checker.getAliasedSymbol(symbol)
      : symbol;
  const exportsByEntry = new Map(
    entries.map((entry, i) => {
      const file = program.getSourceFile(files[i]);
      assert(file, `Missing public source entry: ${entry}`);
      const module = checker.getSymbolAtLocation(file);
      assert(module, `Missing public source module: ${entry}`);
      return [
        entry,
        new Map(
          checker
            .getExportsOfModule(module)
            .map((symbol) => [symbol.name, unalias(symbol)]),
        ),
      ];
    }),
  );
  const text = (node) => node.getText(node.getSourceFile());
  const location = (node) =>
    posix(path.relative(base, node.getSourceFile().fileName));
  const ownerFile = (node) =>
    location(node).startsWith("packages/") &&
    !location(node).includes("/node_modules/");
  const nativeFile = (node) =>
    /(?:\/node_modules\/.*(?:@types\/react(?:-dom)?\/|typescript\/lib\/)|\/lib\.dom\.)/.test(
      posix(node.getSourceFile().fileName),
    );
  const description = (symbol) =>
    symbol
      ? ts.displayPartsToString(symbol.getDocumentationComment(checker))
      : "";
  const documentedDefault = (symbol) => {
    const tag = symbol
      ?.getJsDocTags(checker)
      .find((tag) => tag.name === "defaultValue" || tag.name === "default");
    return tag ? ts.displayPartsToString(tag.text ?? []) : "";
  };
  const typeText = (type, declaration) =>
    checker.typeToString(
      type,
      declaration,
      ts.TypeFormatFlags.NoTruncation |
        ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope,
    );
  function declaredMembers(node) {
    if (!node) return [];
    if (ts.isInterfaceDeclaration(node) || ts.isTypeLiteralNode(node))
      return [...node.members];
    if (ts.isTypeAliasDeclaration(node) || ts.isParenthesizedTypeNode(node))
      return declaredMembers(node.type);
    // The signature itself retains conditional and union branches. Only list
    // literal intersection members here; never flatten a union into required props.
    if (ts.isIntersectionTypeNode(node))
      return node.types.flatMap(declaredMembers);
    return [];
  }
  function propRows(type, declaration, syntax) {
    const rows = new Map();
    for (const member of declaredMembers(syntax)) {
      if (!ts.isPropertySignature(member) && !ts.isMethodSignature(member))
        continue;
      if (
        !member.name ||
        (!ts.isIdentifier(member.name) &&
          !ts.isStringLiteral(member.name) &&
          !ts.isNumericLiteral(member.name))
      )
        continue;
      const name = member.name.text;
      const symbol = checker.getSymbolAtLocation(member.name);
      rows.set(name, {
        name,
        type: ts.isMethodSignature(member)
          ? text(member)
          : member.type
            ? text(member.type)
            : text(member),
        required: !member.questionToken,
        description: description(symbol),
        defaultValue: documentedDefault(symbol),
        origin: "Declared",
      });
    }
    if (type && !(type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown))) {
      for (const symbol of checker.getPropertiesOfType(type)) {
        if (rows.has(symbol.name)) continue;
        const decl = symbol.valueDeclaration ?? symbol.declarations?.[0];
        // Omit the hundreds of inherited React/DOM attributes. Keep other
        // resolved inherited contracts, labelled separately from declarations.
        if (!decl || nativeFile(decl)) continue;
        const valueType = checker.getTypeOfSymbolAtLocation(symbol, decl);
        rows.set(symbol.name, {
          name: symbol.name,
          type: typeText(valueType, declaration),
          required: !(symbol.flags & ts.SymbolFlags.Optional),
          description: description(symbol),
          defaultValue: documentedDefault(symbol),
          origin: ownerFile(decl) ? "Owner / inherited" : "Inherited",
        });
      }
    }
    return [...rows.values()];
  }
  function typeRecord(symbol) {
    const declaration = symbol.declarations?.find(
      (node) =>
        ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node),
    );
    assert(declaration, `No public prop declaration for ${symbol.name}`);
    const type = checker.getDeclaredTypeOfSymbol(symbol);
    return {
      name: symbol.name,
      source: location(declaration),
      description: description(symbol),
      contract: text(declaration),
      props: propRows(type, declaration, declaration),
    };
  }
  function componentRecord(symbol, name) {
    const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
    assert(declaration, `No value declaration for ${name}`);
    const type = checker.getTypeOfSymbolAtLocation(symbol, declaration);
    const signature = type.getCallSignatures()[0];
    const param = signature?.getParameters()[0];
    const paramDecl = param?.valueDeclaration ?? param?.declarations?.[0];
    const parameter =
      paramDecl && ts.isParameter(paramDecl)
        ? paramDecl
        : ts.isFunctionDeclaration(declaration)
          ? declaration.parameters[0]
          : undefined;
    const paramType =
      param &&
      checker.getTypeOfSymbolAtLocation(param, paramDecl ?? declaration);
    // For inline host props, preserve their authored parameter type. For
    // primitive aliases, use the resolved public signature when available.
    const contract = parameter?.type
      ? text(parameter.type)
      : signature
        ? checker.signatureToString(
            signature,
            declaration,
            ts.TypeFormatFlags.NoTruncation,
          )
        : text(declaration);
    return {
      name,
      source: location(declaration),
      description: description(symbol),
      contract,
      props: propRows(paramType, declaration, parameter?.type),
    };
  }
  const result = new Map();
  for (const group of groups) {
    const symbols = exportsByEntry.get(group.entry);
    const guideDirectory = `${posix(path.dirname(group.guide))}/`;
    const graph = group.entry === "@plugmatica/graph";
    const contracts = [...symbols.values()].filter(
      (symbol) =>
        /Props$/.test(symbol.name) &&
        symbol.declarations?.some(
          (decl) =>
            (ts.isInterfaceDeclaration(decl) ||
              ts.isTypeAliasDeclaration(decl)) &&
            (graph
              ? symbol.name === `${group.component}Props`
              : location(decl).startsWith(guideDirectory)),
        ),
    );
    const seen = new Set();
    const records = contracts
      .filter((symbol) => !seen.has(symbol.name) && seen.add(symbol.name))
      .map(typeRecord);
    // Put the named primary props first, rather than depending on barrel order.
    records.sort(
      (a, b) =>
        Number(b.name === `${group.component}Props`) -
        Number(a.name === `${group.component}Props`),
    );
    // Explicitly list real public/compound components which have inline props
    // or no exported matching *Props contract. Do not invent argument values.
    for (const binding of [group.component, ...group.related]) {
      const [name, ...members] = binding.split(".");
      let symbol = symbols.get(name);
      assert(symbol, `${group.title}: missing public value ${name}`);
      for (const member of members) {
        const decl = symbol.valueDeclaration ?? symbol.declarations?.[0];
        symbol = checker.getPropertyOfType(
          checker.getTypeOfSymbolAtLocation(symbol, decl),
          member,
        );
        assert(symbol, `${group.title}: missing compound member ${binding}`);
      }
      if (seen.has(`${binding}Props`)) continue;
      const record = componentRecord(symbol, binding);
      // A compound member can simply reuse a named contract (e.g. Form.Wizard
      // uses WizardProps). Avoid presenting the same contract twice.
      if (records.some((existing) => existing.name === record.contract))
        continue;
      records.push(record);
    }
    assert(
      records.length &&
        records.every((record) => record.contract && record.source),
      `${group.title}: empty API reference`,
    );
    result.set(group.id, records);
  }
  return result;
}
