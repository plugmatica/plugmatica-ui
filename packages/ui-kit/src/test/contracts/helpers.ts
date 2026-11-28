import * as fs from "node:fs";
import * as path from "node:path";

export const packageRoot = process.cwd();
export const componentsRoot = path.join(packageRoot, "src", "components");

export function read(relative: string): string {
  return fs.readFileSync(path.join(packageRoot, relative), "utf8");
}

export function exists(relative: string): boolean {
  return fs.existsSync(path.join(packageRoot, relative));
}

export function normalize(value: string): string {
  return value.split(path.sep).join("/");
}

export function relative(file: string): string {
  return normalize(path.relative(packageRoot, file));
}

export function walk(directory: string): string[] {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

export function resolveRelativeModule(
  fromFile: string,
  specifier: string,
): string | null {
  const base = path.resolve(path.dirname(fromFile), specifier);
  for (const candidate of [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    `${base}.jsx`,
    path.join(base, "index.ts"),
    path.join(base, "index.tsx"),
    path.join(base, "index.js"),
    path.join(base, "index.jsx"),
  ]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile())
      return candidate;
  }
  return null;
}
