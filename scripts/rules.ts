// Checks the repository rules that a machine can check. Run it with `make rules`; CI runs it on every pull request.
// Old code breaks some of them. scripts/rules.json says how often each file may, and a file may never get worse.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const SETTINGS = join(ROOT, "scripts/rules.json");

type Settings = { packages: Record<string, string[]>; allowed: Record<string, Record<string, number>> };

const count = (text: string, pattern: RegExp) => (text.match(pattern) ?? []).length;
const inWeb = (file: string) => /^web\/(app|components|lib)\//.test(file);
const isTest = (file: string) => /\.test\.tsx?$|_test\.go$|\/test\//.test(file);
// CSS without comments and without the lines that define a token, which are where plain values belong.
const styles = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/--[\w-]+\s*:[^;}]*/g, "");

const SIZES = [11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 26, 28];
const offScale = (px: string) => Number(px) < 30 && !SIZES.includes(Number(px)); // bigger headings are drawn per page

// Each of these counts how often one file breaks a rule.
export const counted: Record<string, { files: (file: string) => boolean; count: (text: string) => number; fix: string }> = {
  "css-colour": {
    files: (f) => inWeb(f) && f.endsWith(".css"),
    count: (t) => count(styles(t), /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|oklch)\(|:\s*(white|black)\b/gi),
    fix: "Use a colour token such as var(--text) or var(--line). docs/DESIGN.md lists them.",
  },
  "css-radius": {
    files: (f) => inWeb(f) && f.endsWith(".css"),
    count: (t) => [...styles(t).matchAll(/border-radius\s*:\s*([^;}]+)/g)].filter(([, v]) => !/^(var\(--r[\w-]*\)|0|50%|999px|inherit)$/.test(v.trim())).length,
    fix: "Use var(--r-sm), var(--r), var(--r-lg) or var(--r-xl), or 999px for a pill.",
  },
  "css-text-size": {
    files: (f) => inWeb(f) && f.endsWith(".css"),
    count: (t) => [...styles(t).matchAll(/font-size\s*:\s*([\d.]+)px/g)].filter(([, px]) => offScale(px)).length,
    fix: `Use one of these sizes: ${SIZES.join(", ")}px.`,
  },
  "tsx-colour": {
    files: (f) => inWeb(f) && f.endsWith(".tsx") && !isTest(f),
    count: (t) => count(t, /["'`]#[0-9a-f]{3,8}["'`]|\brgba?\(/gi),
    fix: "Give the element a class and use a colour token in the CSS.",
  },
  "inline-style": {
    files: (f) => inWeb(f) && f.endsWith(".tsx") && !isTest(f),
    count: (t) => count(t, /style=\{\{/g),
    fix: "Move the style to a class in the CSS file of that area.",
  },
  "silenced-check": {
    files: (f) => /^(server|web|install)\/.*\.tsx?$|^cli\/.*\.go$/.test(f),
    count: (t) => count(t, /eslint-disable|@ts-(ignore|nocheck|expect-error)|\bas any\b|\b(test|it|describe)\.(skip|only|todo)\b|\bt\.Skip|\/\/nolint/g),
    fix: "Fix the cause. Don't switch off a type, a lint rule or a test.",
  },
  "sql-value": {
    files: (f) => f.startsWith("server/src/") && f.endsWith(".ts"),
    count: (t) => [...t.matchAll(/`[^`]*`/g)].filter(([q]) => /\b(SELECT|INSERT INTO|UPDATE|DELETE FROM)\b/.test(q)).reduce((n, [q]) => n + count(q, /\$\{/g), 0),
    fix: "Pass values as $1, $2. Only a fixed list of columns from our own code may be put into SQL.",
  },
};

export const hasEmoji = (text: string) => /[\u{1F300}-\u{1FAFF}\u{2705}\u{274C}\u{2728}\u{2B50}]/u.test(text);

export function newMigration(name: string, sql: string): string[] {
  const code = sql.replace(/--.*$/gm, "");
  const problems = [];
  if (!/^\d{3}_[a-z0-9_]+\.sql$/.test(name)) problems.push("name it like 056_short_name.sql");
  if (!sql.startsWith("--")) problems.push("start with a comment: what it is for, and whether it is safe while the API is live");
  if (/^\s*(BEGIN|COMMIT)\s*;/im.test(code) || /\bCONCURRENTLY\b/i.test(code)) problems.push("leave out BEGIN, COMMIT and CONCURRENTLY: each file already runs in one transaction");
  if (/\bCREATE (UNIQUE )?(TABLE|INDEX) (?!IF NOT EXISTS)/i.test(code)) problems.push("write CREATE ... IF NOT EXISTS, so it can run twice");
  if (/\bADD COLUMN (?!IF NOT EXISTS)/i.test(code)) problems.push("write ADD COLUMN IF NOT EXISTS, so it can run twice");
  if (/\bDROP (TABLE|COLUMN) (?!IF EXISTS)/i.test(code)) problems.push("write DROP ... IF EXISTS, so it can run twice");
  return problems;
}

// The values of each token in one theme block of a stylesheet.
export function tokens(css: string, selector: string): Record<string, string> {
  const start = css.indexOf(selector + " {");
  const block = css.slice(start, css.indexOf("\n}", start)).replace(/\/\*[\s\S]*?\*\//g, "");
  return Object.fromEntries([...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value]));
}

// Rows of the colour table in DESIGN.md that give exact values: | `--bg` | `#fff` | `#000` | ... |
export function wrongInDesign(design: string, light: Record<string, string>, dark: Record<string, string>): string[] {
  return [...design.matchAll(/^\| `(--[\w-]+)` \| `(#\w+)` \| `(#\w+)` \|/gm)]
    .filter(([, name, l, d]) => light[name] !== l || (dark[name] ?? light[name]) !== d)
    .map(([, name]) => `docs/DESIGN.md gives the wrong value for ${name}. globals.css has ${light[name]} and ${dark[name] ?? light[name]}.`);
}

// Folders and make targets that a rules file names in backticks, so the rules can't point at something that is gone.
export function named(text: string) {
  const quoted = [...text.matchAll(/`([^`\n]+)`/g)].map(([, t]) => t);
  return {
    paths: quoted.filter((t) => /^(server|web|cli|install|selfhost|migrations|docs|scripts|skills|\.agent|\.github)\/[\w./()[\]-]*$/.test(t) && !/NNN|node_modules|\.open-next/.test(t)),
    targets: quoted.flatMap((t) => t.match(/^make ([a-z-]+)/)?.[1] ?? []),
  };
}

function git(...args: string[]): string | null {
  const run = Bun.spawnSync(["git", ...args], { cwd: ROOT });
  return run.success ? run.stdout.toString().trim() : null;
}

function packagesOf(folder: string): string[] {
  const { dependencies, devDependencies, peerDependencies } = JSON.parse(read(`${folder}/package.json`));
  return Object.keys({ ...dependencies, ...devDependencies, ...peerDependencies }).sort();
}

const read = (file: string) => readFileSync(join(ROOT, file), "utf8");

function main() {
  const settings: Settings = JSON.parse(readFileSync(SETTINGS, "utf8"));
  const problems: string[] = [];
  const files = git("ls-files", "-co", "--exclude-standard")!.split("\n").filter((f) => existsSync(join(ROOT, f)));

  for (const [rule, { files: applies, count, fix }] of Object.entries(counted)) {
    for (const file of files.filter(applies)) {
      const found = count(read(file)), allowed = settings.allowed[rule]?.[file] ?? 0;
      if (found > allowed) problems.push(`${file}: ${rule}, found ${found}, allowed ${allowed}. ${fix}`);
    }
  }

  for (const file of files.filter((f) => /^(server|web|cli|install|docs|\.agent|skills)\/.*\.(tsx?|go|mdx?|css)$/.test(f)))
    if (hasEmoji(read(file))) problems.push(`${file}: has an emoji. Envi uses none in the product, docs or code.`);

  for (const folder of ["server", "web", "install"])
    for (const name of packagesOf(folder))
      if (!settings.packages[folder].includes(name)) problems.push(`${folder}/package.json: ${name} is a new package. Write it without one, or ask the maintainer to add it to scripts/rules.json.`);
  const goPackages = [...read("cli/go.mod").matchAll(/^\t(\S+) v\S+$/gm)].map(([, name]) => name);
  for (const name of goPackages)
    if (!settings.packages.cli.includes(name)) problems.push(`cli/go.mod: ${name} is a new package. Write it without one, or ask the maintainer to add it to scripts/rules.json.`);

  // A migration on main has run on real databases, so it can't change any more.
  const main = git("merge-base", "origin/main", "HEAD") || git("rev-parse", "--verify", "origin/main");
  if (!main) console.warn("No origin/main here, so migrations were not compared with it.");
  const released = main ? git("ls-tree", "--name-only", main, "migrations/")!.split("\n").filter((f) => /\/\d.*\.sql$/.test(f)) : [];
  const changed = main ? git("diff", "--name-only", "--no-renames", main, "--", ...released)!.split("\n").filter(Boolean) : [];
  for (const file of changed) problems.push(`${file}: has already run on real databases. Put it back and add a new migration.`);
  const migrations = files.filter((f) => /^migrations\/.*\.sql$/.test(f) && f !== "migrations/schema.sql");
  if (main) for (const file of migrations.filter((f) => !released.includes(f)))
    for (const problem of newMigration(file.slice("migrations/".length), read(file))) problems.push(`${file}: ${problem}.`);
  const numbers = migrations.map((f) => f.slice("migrations/".length, "migrations/".length + 3));
  for (const n of new Set(numbers.filter((n, i) => numbers.indexOf(n) !== i))) problems.push(`migrations/: two files have the number ${n}.`);

  const css = read("web/app/(app)/globals.css");
  problems.push(...wrongInDesign(read("docs/DESIGN.md"), tokens(css, ":root"), tokens(css, "html[data-theme=dark]")));

  const targets = [...read("Makefile").matchAll(/^([a-z-]+):/gm)].map(([, name]) => name);
  for (const file of files.filter((f) => /^(AGENTS\.md|docs\/GUIDELINES\.md|docs\/DESIGN\.md|\.agent\/.*\.md)$/.test(f))) {
    const { paths, targets: used } = named(read(file));
    for (const path of paths) if (!existsSync(join(ROOT, path))) problems.push(`${file}: names ${path}, which does not exist.`);
    for (const target of used) if (!targets.includes(target)) problems.push(`${file}: names make ${target}, which does not exist.`);
  }

  if (problems.length) {
    console.error(problems.map((p) => `- ${p}`).join("\n"));
    console.error(`\n${problems.length} broken rule${problems.length === 1 ? "" : "s"}. Fix the code. Don't raise a number in scripts/rules.json.`);
    process.exit(1);
  }
  console.log("All rules hold.");
}

if (import.meta.main) main();
