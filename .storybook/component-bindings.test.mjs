// Installed TypeScript check for the real owner value exports behind each
// generated Docs page. No hardcoded inventory, browser or fake component.
import assert from "node:assert/strict";
import path from "node:path";
import { createRequire } from "node:module";
import { test } from "node:test";
import { root, collectCatalogue } from "./demo-catalogue.mjs";
import { sourceEntries } from "./source-entries.mjs";
const ts = createRequire(import.meta.url)("typescript");

test("all component Docs bind to real owner value exports and compound members", () => {
  const groups = collectCatalogue(root);
  const entries = [...new Set(groups.map((group) => group.entry))];
  const files = entries.map((entry) => path.join(root, sourceEntries[entry]));
  const configFile = ts.readConfigFile(
    path.join(root, "tsconfig.storybook.json"),
    ts.sys.readFile,
  );
  assert(!configFile.error, "Cannot read workshop tsconfig");
  const config = ts.parseJsonConfigFileContent(configFile.config, ts.sys, root);
  const program = ts.createProgram(files, config.options);
  const checker = program.getTypeChecker();
  const symbols = new Map(
    entries.map((entry, i) => [
      entry,
      new Map(
        checker
          .getExportsOfModule(
            checker.getSymbolAtLocation(program.getSourceFile(files[i])),
          )
          .map((symbol) => [symbol.name, symbol]),
      ),
    ]),
  );
  let checked = 0;
  for (const group of groups) {
    for (const binding of [group.component, ...group.related]) {
      const [name, ...members] = binding.split(".");
      let symbol = symbols.get(group.entry).get(name);
      assert(
        symbol,
        `${group.title}: ${binding} is not exported by ${group.entry}`,
      );
      if (symbol.flags & ts.SymbolFlags.Alias)
        symbol = checker.getAliasedSymbol(symbol);
      assert(
        symbol.flags & ts.SymbolFlags.Value,
        `${group.title}: ${name} is not a value export`,
      );
      for (const member of members) {
        const location = symbol.valueDeclaration ?? symbol.declarations?.[0];
        assert(location, `${group.title}: no declaration for ${symbol.name}`);
        symbol = checker.getPropertyOfType(
          checker.getTypeOfSymbolAtLocation(symbol, location),
          member,
        );
        assert(symbol, `${group.title}: no compound member ${binding}`);
      }
      checked++;
    }
  }
  console.log(
    `Verified ${checked} component value bindings across ${groups.length} owner Docs pages.`,
  );
});
