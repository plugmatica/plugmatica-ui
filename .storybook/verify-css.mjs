import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
export const expectedLayers = ["properties", "theme", "base", "components", "utilities"];
// Top-level named layers are ordered by their FIRST occurrence, not by
// specificity or by a later order statement. This probe is deliberately scoped
// to the canonical stylesheet and the actual two owner component CSS imports.
export function firstSeenLayers(...styles) {
  const layers = new Set();
  for (const css of styles) for (const [,names] of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/@layer\s+([\w-]+(?:\s*,\s*[\w-]+)*)\s*[;{]/g)) {
    for (const name of names.split(",")) layers.add(name.trim());
  }
  return [...layers];
}
export function verifyPreviewHead(html) {
  const declaration = html.match(/<style\b[^>]*\bid=["']plugmatica-workshop-layer-order["'][^>]*>([\s\S]*?)<\/style>/i)?.[1];
  assert(declaration, "Missing early workshop cascade layer declaration");
  assert.deepEqual(firstSeenLayers(declaration),expectedLayers,"Incorrect early workshop cascade order");
  return declaration;
}
export function verifyWorkshopCss(css, { compiled = true } = {}) {
  for (const [label,pattern] of [
    ["Button layout", /\.pm-btn\s*\{[^}]*display\s*:\s*inline-flex\b/],
    ["solid Button paint", /\.pm-btn\[data-variant=["']?solid["']?\][^{]*\{[^}]*background-color\s*:/],
    ["Button geometry token", /--pm-btn-height-md\s*:/],
    ["light palette", /\[data-theme\s*=\s*["']?light["']?\]/],
    ["dark palette", /\[data-theme\s*=\s*["']?dark["']?\]/],
    ["demo gap utility", /\.gap-6\s*\{[^}]*gap\s*:/],
    ["demo flex utility", /\.flex\s*\{[^}]*display\s*:\s*flex\b/],
  ]) assert.match(css,pattern,`Missing compiled workshop CSS: ${label}`);
  if (compiled) assert(!/@(?:apply|config|source|reference|tailwind)\s/.test(css),"Uncompiled Tailwind directives in workshop stylesheet");
  return true;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const css = fs.readFileSync(new URL("./.generated/ui.css",import.meta.url),"utf8");
  const head = fs.readFileSync(new URL("./preview-head.html",import.meta.url),"utf8");
  const declaration = verifyPreviewHead(head);
  verifyWorkshopCss(css);
  const layers = firstSeenLayers(declaration,css);
  assert(layers.indexOf("base") < layers.indexOf("components"),"Tailwind reset must precede components");
  console.log(`Workshop CSS PASS: ${Buffer.byteLength(css)} bytes, Button selectors/tokens, both palettes, demo utilities and early layer order.`);
}
