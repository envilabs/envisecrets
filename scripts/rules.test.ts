import { expect, test } from "bun:test";
import { counted, hasEmoji, named, newMigration, tokens, wrongInDesign } from "./rules";

test("plain colours count, tokens and comments don't", () => {
  const css = "/* #fff */ :root { --bg: #fff; }\n.a { color: #1b1b19; background: rgba(0, 0, 0, .1); border: 1px solid var(--line) }\n.b { color: white }";
  expect(counted["css-colour"].count(css)).toBe(3);
});

test("corners and text sizes off the scale count", () => {
  expect(counted["css-radius"].count(".a{border-radius:var(--r)}.b{border-radius:7px}.c{border-radius:999px}.d{border-radius:0}")).toBe(1);
  expect(counted["css-text-size"].count(".a{font-size:14px}.b{font-size:13.5px}.c{font-size:64px}.d{font-size:17px}")).toBe(2);
});

test("colours and styles written in TSX count", () => {
  expect(counted["tsx-colour"].count(`<a href="#top" /><path fill="#ff5a1f" />`)).toBe(1);
  expect(counted["inline-style"].count("<p style={{ margin: 4 }} />")).toBe(1);
});

test("switched-off checks count", () => {
  expect(counted["silenced-check"].count("// @ts-ignore\nconst a = b as any;\ntest.skip('x', () => {});")).toBe(3);
  expect(counted["silenced-check"].count('t.Skip("later")')).toBe(1);
});

test("a value put into SQL counts, other templates don't", () => {
  expect(counted["sql-value"].count("db.one(`SELECT 1 FROM users WHERE id = '${id}'`)")).toBe(1);
  expect(counted["sql-value"].count("db.one(`SELECT 1 FROM users WHERE id = $1`, [id]); `hello ${name}`")).toBe(0);
});

test("a new migration has to be safe to run twice", () => {
  expect(newMigration("056_notes.sql", "-- Notes. Safe while the API is live.\nCREATE TABLE IF NOT EXISTS notes (id uuid);\nALTER TABLE users ADD COLUMN IF NOT EXISTS note text;")).toEqual([]);
  expect(newMigration("56-notes.sql", "BEGIN;\nCREATE TABLE notes (id uuid);\nALTER TABLE users ADD COLUMN note text;\nALTER TABLE users DROP COLUMN old;\nCOMMIT;")).toHaveLength(6);
});

test("the colour table in DESIGN.md has to match the CSS", () => {
  const css = ":root {\n  --bg: #fff;\n  --accent: #f90;\n}\nhtml[data-theme=dark] {\n  --bg: #111;\n}\n";
  const light = tokens(css, ":root"), dark = tokens(css, "html[data-theme=dark]");
  expect(wrongInDesign("| `--bg` | `#fff` | `#111` | x |\n| `--accent` | `#f90` | `#f90` | x |", light, dark)).toEqual([]);
  expect(wrongInDesign("| `--bg` | `#fff` | `#000` | x |", light, dark)).toHaveLength(1);
});

test("finds the folders and make targets that a rules file names", () => {
  expect(named("Read `docs/DESIGN.md`, run `make diagram`, see `POST /billing` and `web/app/(app)/page.tsx`.")).toEqual({
    paths: ["docs/DESIGN.md", "web/app/(app)/page.tsx"], targets: ["diagram"],
  });
});

test("emoji are found, ordinary symbols aren't", () => {
  expect([hasEmoji("Done \u{1F389}"), hasEmoji("Save… © ✓ →")]).toEqual([true, false]);
});
