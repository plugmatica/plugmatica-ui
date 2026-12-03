/** Mount every copied example in both real package stylesheet modes. */
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { withChromium } from "../geometry/chromium.mjs";
import { modes, themes } from "./prepare.mjs";

export function validateCatalogueReport(report, demos) {
  const expected = modes
    .flatMap((mode) =>
      themes.flatMap((theme) =>
        demos.map((demo) => `${mode}/${theme}/${demo.id}`),
      ),
    )
    .sort();
  assert.deepEqual(
    report
      .map((result) => `${result.mode}/${result.theme}/${result.id}`)
      .sort(),
    expected,
    "Incomplete or duplicate catalogue mount coverage",
  );
  const failures = report.filter(
    (result) => !Array.isArray(result.errors) || result.errors.length,
  );
  assert.equal(
    failures.length,
    0,
    `${failures.length}/${expected.length} mounted catalogue cases failed:\n${failures
      .slice(0, 25)
      .map(
        (result) =>
          `${result.mode}/${result.theme}/${result.id}: ${result.errors?.join("; ")}`,
      )
      .join("\n")}`,
  );
}
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
};
export async function verifyCatalogueBrowser(project, demos) {
  const directory = fs.realpathSync(path.join(project, "catalogue-dist"));
  // Serve only built assets, not the consumer project or node_modules.
  const server = http.createServer((req, res) => {
    try {
      const file = path.resolve(
        directory,
        `.${decodeURIComponent(new URL(req.url, "http://localhost").pathname)}`,
      );
      if (!file.startsWith(directory + path.sep) || !fs.statSync(file).isFile())
        throw new Error("not found");
      const real = fs.realpathSync(file);
      if (!real.startsWith(directory + path.sep)) throw new Error("not found");
      res.writeHead(200, {
        "content-type": mime[path.extname(real)] ?? "application/octet-stream",
        "cache-control": "no-store",
        "content-security-policy":
          "default-src 'self' data: blob:; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self' data:; object-src 'none'",
      });
      fs.createReadStream(real).pipe(res);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const report = [];
  try {
    await withChromium("Catalogue", async (send) => {
      for (const mode of modes) {
        const { targetId } = await send("Target.createTarget", {
          url: "about:blank",
        });
        const { sessionId } = await send("Target.attachToTarget", {
          targetId,
          flatten: true,
        });
        try {
          const call = (method, params = {}) => send(method, params, sessionId);
          await call("Emulation.setDeviceMetricsOverride", {
            width: 960,
            height: 800,
            deviceScaleFactor: 1,
            mobile: false,
          });
          const url = `${origin}/${mode}/catalogue-${mode}.html`;
          // Vite emits absolute asset URLs unless its base is relative. The
          // catalogue build uses base './', so each mode stays isolated.
          const navigation = await call("Page.navigate", { url });
          assert(!navigation.errorText, navigation.errorText);
          async function evaluate(expression, awaitPromise = false) {
            const response = await call("Runtime.evaluate", {
              expression,
              returnByValue: true,
              awaitPromise,
            });
            assert(
              !response.exceptionDetails,
              `Catalogue script failed: ${JSON.stringify(response.exceptionDetails)}`,
            );
            return response.result.value;
          }
          let ready = false;
          for (let i = 0; i < 100 && !ready; i++) {
            ready = await evaluate(
              `location.href === ${JSON.stringify(url)} && !!window.pmCatalogue`,
            );
            if (!ready) await sleep(100);
          }
          assert(ready, `Catalogue entry did not start: ${mode}`);
          assert.deepEqual(
            (await evaluate("window.pmCatalogue.ids")).sort(),
            demos.map((demo) => demo.id).sort(),
          );
          await evaluate("window.pmCatalogue.checkStylesheet()");
          for (const theme of themes) {
            for (const demo of demos) {
              const result = await evaluate(
                `window.pmCatalogue.run(${JSON.stringify(demo.id)}, ${JSON.stringify(theme)})`,
                true,
              );
              assert.equal(result.id, demo.id);
              assert.equal(result.theme, theme);
              report.push({ ...result, mode });
            }
            console.log(
              `${mode}.css / ${theme}: ${report.filter((result) => result.mode === mode && result.theme === theme && result.errors.length === 0).length}/${demos.length} mounted`,
            );
          }
        } finally {
          await send("Target.closeTarget", { targetId });
        }
      }
    });
    validateCatalogueReport(report, demos);
    return report;
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
}
