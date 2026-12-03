// pnpm exports its own configuration to lifecycle scripts as npm_config_*
// variables. Remove only the pnpm-specific options before invoking npm itself.
// Registry, proxy, TLS, authentication and normal npm diagnostics are unchanged.
const pnpmOnlyOptions = new Set([
  "prefer-workspace-packages",
  "verify-deps-before-run",
  "npm-globalconfig",
  "link-workspace-packages",
  "recursive",
  "-jsr-registry",
]);

export function npmEnvironment(source = process.env) {
  const env = { ...source };
  for (const key of Object.keys(env)) {
    if (!/^npm_config_/i.test(key)) continue;
    const name = key
      .slice("npm_config_".length)
      .toLowerCase()
      .replaceAll("_", "-");
    if (pnpmOnlyOptions.has(name)) delete env[key];
  }
  return env;
}
