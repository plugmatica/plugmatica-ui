#!/usr/bin/env node
/** Verify the built CSS in Chromium without adding a test dependency or
 * downloading a browser. CDP uses private pipes, not a listening socket. */
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runGeometryFixtures } from './fixtures.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
// Compile the actual internal DOM helper rather than duplicating its arithmetic
// in fixtures. TypeScript is already a pinned workspace dev dependency.
const ts = createRequire(import.meta.url)('typescript');
const textareaHelper = ts.transpileModule(readFileSync(path.join(root, 'packages/ui-kit/src/components/ui/textarea/resizeTextarea.ts'), 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText;
const tabHelper = ts.transpileModule(readFileSync(path.join(root, 'packages/ui-kit/src/components/navigation/tabs/tabOverflow.ts'), 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText;
const args = process.argv.slice(2);
assert(args.length === 0 || (args.length === 2 && args[0] === '--css-dir'), 'Usage: node scripts/geometry/verify.mjs [--css-dir DIR]');
const cssDir = args.length ? path.resolve(args[1]) : path.join(root, 'packages/ui-kit/dist');
const candidates = process.env.CHROMIUM_PATH ? [process.env.CHROMIUM_PATH] : ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable'];
const browser = candidates.find(candidate => spawnSync(candidate, ['--version'], { encoding: 'utf8', timeout: 5000 }).status === 0);
assert(browser, 'Chromium/Chrome required; install it or set CHROMIUM_PATH. Geometry verification does not silently skip.');
console.log(`Geometry verification: ${spawnSync(browser, ['--version'], { encoding: 'utf8' }).stdout.trim()}`);

const profile = mkdtempSync(path.join(tmpdir(), 'plugmatica-geometry-'));
const flags = ['--headless', '--disable-gpu', '--disable-dev-shm-usage', '--disable-background-networking', '--disable-component-update', '--disable-extensions', '--disable-default-apps', '--disable-sync', '--no-first-run', '--no-default-browser-check', '--force-device-scale-factor=1', '--remote-debugging-pipe', `--user-data-dir=${profile}`, 'about:blank'];
// Restricted/root-only development containers may explicitly opt out.
// Normal developer and CI invocations retain the browser sandbox.
if (process.env.UI_GEOMETRY_NO_SANDBOX === '1') flags.unshift('--no-sandbox');
const child = spawn(browser, flags, { stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'] });
let stderr = '';
child.stderr.setEncoding('utf8');
child.stderr.on('data', chunk => { stderr = (stderr + chunk).slice(-8000); });
let id = 0;
const pending = new Map();
function rejectPending(error) {
  for (const request of pending.values()) { clearTimeout(request.timer); request.reject(error); }
  pending.clear();
}
const exited = new Promise(resolve => {
  child.once('exit', (code, signal) => { rejectPending(new Error(`Chromium exited (${code ?? signal}): ${stderr}`)); resolve(); });
  child.once('error', error => { rejectPending(error); resolve(); });
});
let buffer = '';
child.stdio[4].setEncoding('utf8');
child.stdio[4].on('data', chunk => {
  buffer += chunk;
  let boundary;
  while ((boundary = buffer.indexOf('\0')) >= 0) {
    const message = JSON.parse(buffer.slice(0, boundary));
    buffer = buffer.slice(boundary + 1);
    const request = pending.get(message.id);
    if (!request) continue;
    pending.delete(message.id);
    clearTimeout(request.timer);
    if (message.error) request.reject(new Error(JSON.stringify(message.error)));
    else request.resolve(message.result);
  }
});
child.stdio[3].on('error', rejectPending);
function send(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    const requestId = ++id;
    const timer = setTimeout(() => { pending.delete(requestId); reject(new Error(`Timed out: ${method}\n${stderr}`)); }, 30000);
    pending.set(requestId, { resolve, reject, timer });
    child.stdio[3].write(JSON.stringify({ id: requestId, method, params, ...(sessionId ? { sessionId } : {}) }) + '\0');
  });
}
try {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Emulation.setDeviceMetricsOverride', { width: 960, height: 800, deviceScaleFactor: 1, mobile: false }, sessionId);
  let total = 0;
  let failed = 0;
  for (const stylesheet of ['components.css', 'styles.css']) {
    const css = readFileSync(path.join(cssDir, stylesheet), 'utf8');
    assert(css.includes('.pm-toast'), `${stylesheet}: missing compiled component CSS; build UI Kit first`);
    // Do not navigate to external sites or serve a network endpoint. Inject
    // the built stylesheet and run the same isolated DOM fixtures in each pass.
    const expression = `document.documentElement.removeAttribute('dir'); document.documentElement.removeAttribute('data-theme'); document.head.replaceChildren(); document.body.replaceChildren(); { const style=document.createElement('style');style.textContent=${JSON.stringify(css)};document.head.append(style); } (() => { const exports = {}; ${textareaHelper} ${tabHelper} return (${runGeometryFixtures.toString()})(exports); })()`;
    const response = await send('Runtime.evaluate', { expression, returnByValue: true }, sessionId);
    assert(!response.exceptionDetails, `${stylesheet}: browser script failed: ${JSON.stringify(response.exceptionDetails)}`);
    const report = response.result.value;
    assert(report.cases > 0 && Array.isArray(report.failures), 'Invalid browser report');
    total += report.cases;
    failed += report.failures.length;
    console.log(`${stylesheet}: ${report.cases - report.failures.length}/${report.cases} cases passed`);
    for (const failure of report.failures.slice(0, 30)) console.error(`  ${failure}`);
    if (report.failures.length > 30) console.error(`  ... ${report.failures.length - 30} more failures`);
  }
  assert.equal(failed, 0, `${failed}/${total} geometry cases failed`);
  console.log(`Geometry PASS: ${total}/${total} cases`);
} finally {
  // Close gracefully, then force cleanup if the browser does not exit.
  child.stdio[3].end();
  const timeout = setTimeout(() => child.kill('SIGKILL'), 3000);
  await exited;
  clearTimeout(timeout);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
