import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { collectCatalogue } from "./demo-catalogue.mjs";
import { verifyPreviewHead, verifyWorkshopCss } from "./verify-css.mjs";
export function workshopExpectedEntries(groups = collectCatalogue()) {
  return Object.fromEntries([
    ...groups.map((group) => [`${group.id}--docs`, "docs"]),
    ...groups.flatMap((group) => group.demos.map((demo) => [demo.id, "story"])),
  ]);
}
export function verifyWorkshopIndex(index, groups = collectCatalogue()) {
  assert(
    index.entries && typeof index.entries === "object",
    "Expected a Storybook index",
  );
  const expected = workshopExpectedEntries(groups);
  for (const [id, type] of Object.entries(expected))
    assert.equal(
      index.entries[id]?.type,
      type,
      `Missing indexed ${type}: ${id}`,
    );
  for (const group of groups) {
    for (const id of [`${group.id}--docs`, ...group.demos.map((d) => d.id)]) {
      assert.equal(
        index.entries[id].title,
        group.title,
        `Wrong category / title for ${id}`,
      );
    }
  }
  const unexpected = Object.keys(index.entries).filter(
    (id) => !Object.hasOwn(expected, id),
  );
  assert.deepEqual(
    unexpected,
    [],
    "Unexpected indexed workshop entries (stale or duplicated examples)",
  );
  return {
    stories: Object.values(expected).filter((type) => type === "story").length,
    docs: groups.length,
    demos: groups.reduce((n, g) => n + g.demos.length, 0),
  };
}
// The pinned Storybook build writes a JSON FEATURES object to both entry
// pages. Verify the emitted feature flags, rather than trusting source config.
export function verifyVisualFeatures(html) {
  const json = html.match(
    /window(?:\.FEATURES|\[['"]FEATURES['"]\])\s*=\s*(\{[\s\S]*?\})\s*;/,
  )?.[1];
  assert(json, "Missing Storybook FEATURES object");
  const features = JSON.parse(json);
  for (const name of [
    "controls",
    "actions",
    "interactions",
    "sidebarOnboardingChecklist",
    "menuOnboardingChecklist",
  ])
    assert.equal(
      features[name],
      false,
      `Storybook feature must be disabled: ${name}`,
    );
  return features;
}
function readCss(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory()
      ? readCss(file)
      : entry.isFile() && file.endsWith(".css")
        ? [fs.readFileSync(file, "utf8")]
        : [];
  });
}
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const directory = fileURLToPath(
    new URL("../storybook-static/", import.meta.url),
  );
  const result = verifyWorkshopIndex(
    JSON.parse(fs.readFileSync(path.join(directory, "index.json"), "utf8")),
  );
  const iframe = fs.readFileSync(path.join(directory, "iframe.html"), "utf8");
  verifyVisualFeatures(
    fs.readFileSync(path.join(directory, "index.html"), "utf8"),
  );
  verifyVisualFeatures(iframe);
  verifyPreviewHead(iframe);
  verifyWorkshopCss(readCss(directory).join("\n"), { compiled: false });
  console.log(
    `Storybook output PASS: ${result.stories} stories (${result.demos} source demos), ${result.docs} Docs pages, disabled editing/testing and onboarding features, preview cascade declaration and emitted CSS; manual visual acceptance still required.`,
  );
}
