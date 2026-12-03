/** Shared bounded Chromium CDP pipe transport. No browser download or debug TCP port. */
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

export async function withChromium(label, run) {
  const candidates = process.env.CHROMIUM_PATH
    ? [process.env.CHROMIUM_PATH]
    : ["chromium", "chromium-browser", "google-chrome", "google-chrome-stable"];
  const browser = candidates.find(
    (candidate) =>
      spawnSync(candidate, ["--version"], { encoding: "utf8", timeout: 5000 })
        .status === 0,
  );
  assert(
    browser,
    "Chromium/Chrome required; install it or set CHROMIUM_PATH. Browser verification does not silently skip.",
  );
  console.log(
    `${label} verification: ${spawnSync(browser, ["--version"], { encoding: "utf8" }).stdout.trim()}`,
  );

  const profile = mkdtempSync(path.join(tmpdir(), `plugmatica-${label}-`));
  const flags = [
    "--headless",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--disable-background-networking",
    "--disable-component-update",
    "--disable-extensions",
    "--disable-default-apps",
    "--disable-sync",
    "--no-first-run",
    "--no-default-browser-check",
    "--force-device-scale-factor=1",
    "--remote-debugging-pipe",
    `--user-data-dir=${profile}`,
    "about:blank",
  ];
  // Restricted/root-only development containers may explicitly opt out.
  // Normal developer and CI invocations retain the browser sandbox.
  if (process.env.UI_GEOMETRY_NO_SANDBOX === "1") flags.unshift("--no-sandbox");
  const child = spawn(browser, flags, {
    stdio: ["ignore", "ignore", "pipe", "pipe", "pipe"],
  });
  let stderr = "";
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (chunk) => {
    stderr = (stderr + chunk).slice(-8000);
  });
  let id = 0;
  let closing = false;
  let transportError;
  let exitStatus = "unknown";
  const pending = new Map();
  function rejectPending(error) {
    for (const request of pending.values()) {
      clearTimeout(request.timer);
      request.reject(error);
    }
    pending.clear();
  }
  function failTransport(error) {
    if (closing || transportError) return;
    transportError = error;
    rejectPending(error);
  }
  // Wait for close, not just exit, so Chromium's final stderr is captured.
  const exited = new Promise((resolve) => {
    child.once("close", (code, signal) => {
      exitStatus = signal ? `signal ${signal}` : `code ${code ?? "unknown"}`;
      failTransport(new Error(`Chromium closed unexpectedly (${exitStatus})`));
      resolve();
    });
  });
  child.once("exit", (code, signal) => {
    exitStatus = signal ? `signal ${signal}` : `code ${code ?? "unknown"}`;
    failTransport(new Error(`Chromium exited unexpectedly (${exitStatus})`));
  });
  child.once("error", (error) =>
    failTransport(
      new Error(`Cannot launch Chromium: ${error.message}`, { cause: error }),
    ),
  );
  for (const [name, stream] of [
    ["CDP write pipe", child.stdio[3]],
    ["CDP read pipe", child.stdio[4]],
    ["stderr", child.stderr],
  ]) {
    stream.on("error", (error) =>
      failTransport(new Error(`${name}: ${error.message}`, { cause: error })),
    );
  }
  child.stdio[4].on("end", () =>
    failTransport(new Error("Chromium CDP read pipe closed unexpectedly")),
  );
  let buffer = "";
  child.stdio[4].setEncoding("utf8");
  child.stdio[4].on("data", (chunk) => {
    buffer += chunk;
    let boundary;
    while ((boundary = buffer.indexOf("\0")) >= 0) {
      const payload = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 1);
      let message;
      try {
        message = JSON.parse(payload);
      } catch (error) {
        failTransport(
          new Error("Invalid Chromium CDP response", { cause: error }),
        );
        return;
      }
      const request = pending.get(message.id);
      if (!request) continue;
      pending.delete(message.id);
      clearTimeout(request.timer);
      if (message.error)
        request.reject(new Error(JSON.stringify(message.error)));
      else request.resolve(message.result);
    }
  });
  function send(method, params = {}, sessionId) {
    if (transportError) return Promise.reject(transportError);
    return new Promise((resolve, reject) => {
      const requestId = ++id;
      const timer = setTimeout(
        () =>
          failTransport(new Error(`Timed out waiting for Chromium: ${method}`)),
        30000,
      );
      pending.set(requestId, { resolve, reject, timer });
      try {
        child.stdio[3].write(
          JSON.stringify({
            id: requestId,
            method,
            params,
            ...(sessionId ? { sessionId } : {}),
          }) + "\0",
        );
      } catch (error) {
        failTransport(
          new Error(`Chromium CDP write failed: ${error.message}`, {
            cause: error,
          }),
        );
      }
    });
  }
  try {
    return await run(send);
  } finally {
    // Close gracefully, then force cleanup if the browser does not exit.
    closing = true;
    child.stdio[3].end();
    const timeout = setTimeout(() => child.kill("SIGKILL"), 3000);
    await exited;
    clearTimeout(timeout);
    if (transportError) {
      console.error(
        `Chromium transport failure: ${transportError.message} (${exitStatus})`,
      );
      console.error(
        `Browser stderr (last 8000 characters):\n${stderr.trim() || "(no stderr captured)"}`,
      );
    }
    rmSync(profile, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100,
    });
    if (transportError) throw transportError;
  }
}
