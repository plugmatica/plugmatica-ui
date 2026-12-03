import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import ts from "typescript";

const packages = fileURLToPath(new URL("../../packages/", import.meta.url));
// This is deliberately repository-wide, not limited to the migrated styling groups.
function* demoFiles(directory) {
  for (const item of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, item.name);
    if (
      item.isDirectory() &&
      !["node_modules", "dist", ".generated"].includes(item.name)
    )
      yield* demoFiles(file);
    else if (
      item.isFile() &&
      /[/\\]demo[/\\]/.test(file) &&
      /\.[jt]sx?$/.test(item.name)
    )
      yield file;
  }
}

// These demos deliberately have no persistence handler. Input shows the public
// invalid prop after the first submission; the controlled-field demo uses watch.
const noValueHandlers = new Set([
  "ui-kit/src/components/ui/input/demo/invalid.tsx",
  "ui-kit/src/components/form/demo/controlled-field.tsx",
]);

test("every canonical form demo uses typed registered form values, not DOM submission", () => {
  let count = 0;
  for (const file of demoFiles(packages)) {
    const relative = path.relative(packages, file).split(path.sep).join("/");
    const source = ts.createSourceFile(
      file,
      readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    const functions = new Map();
    const typedForms = new Set();
    const walk = (node, visit) => {
      visit(node);
      ts.forEachChild(node, (child) => walk(child, visit));
    };
    const loc = (node) =>
      `${relative}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1}`;
    walk(source, (node) => {
      if (
        ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        node.initializer
      ) {
        const init = node.initializer;
        if (ts.isArrowFunction(init) || ts.isFunctionExpression(init))
          functions.set(node.name.text, init);
        if (
          ts.isCallExpression(init) &&
          init.expression.getText(source) === "useForm" &&
          init.typeArguments?.length
        )
          typedForms.add(node.name.text);
      } else if (ts.isFunctionDeclaration(node) && node.name)
        functions.set(node.name.text, node);
    });
    walk(source, (node) => {
      if (
        ts.isNewExpression(node) &&
        node.expression.getText(source) === "FormData"
      )
        assert.fail(
          `${loc(node)}: consume submitted form values instead of FormData`,
        );
      if (!ts.isJsxOpeningElement(node) && !ts.isJsxSelfClosingElement(node))
        return;
      const tag = node.tagName.getText(source);
      assert.notEqual(
        tag,
        "form",
        `${loc(node)}: use the public Form instead of a native form`,
      );
      const attribute = (name) =>
        node.attributes.properties.find(
          (prop) =>
            ts.isJsxAttribute(prop) && prop.name.getText(source) === name,
        );
      const onSubmit = attribute("onSubmit");
      if (tag !== "Form" && !onSubmit) return;
      assert.equal(tag, "Form", `${loc(node)}: submit through public Form`);
      const instance = attribute("form")?.initializer;
      assert(
        instance &&
          ts.isJsxExpression(instance) &&
          instance.expression &&
          typedForms.has(instance.expression.getText(source)),
        `${loc(node)}: provide a typed useForm instance`,
      );
      assert(
        onSubmit &&
          ts.isJsxExpression(onSubmit.initializer) &&
          onSubmit.initializer.expression,
        `${loc(node)}: provide the typed submission callback`,
      );
      const expression = onSubmit.initializer.expression;
      const handler = ts.isIdentifier(expression)
        ? functions.get(expression.text)
        : expression;
      assert(
        handler &&
          (ts.isArrowFunction(handler) ||
            ts.isFunctionExpression(handler) ||
            ts.isFunctionDeclaration(handler)),
        `${loc(onSubmit)}: resolve the actual submission callback`,
      );
      assert(
        handler.parameters.length <= 1,
        `${loc(onSubmit)}: use the values argument, not the submit event`,
      );
      assert(
        handler.parameters.length === 1 || noValueHandlers.has(relative),
        `${loc(onSubmit)}: consume validated values`,
      );
      if (handler.body)
        walk(handler.body, (child) => {
          if (ts.isPropertyAccessExpression(child))
            assert(
              ![
                "getValues",
                "preventDefault",
                "currentTarget",
                "target",
                "elements",
              ].includes(child.name.text),
              `${loc(child)}: do not recover values from the form or DOM during submission`,
            );
        });
      count++;
    });
  }
  assert(count >= 28, "the full form demo inventory must be traversed");
});
