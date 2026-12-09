// Run by `npm test` before the Vitest suite.
//   1. Every fixture validates against fixtures/schema.json.
//   2. Every name in icons/icons.json exists in the pinned lucide-static.
//   3. The committed build outputs equal a fresh build.
//   4. css/ui.css compiles, with both themes and the token utilities.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv";

const root = fileURLToPath(new URL("..", import.meta.url));
const failures = [];

// 1. Fixtures
const ajv = new Ajv({ allErrors: true });
const validate = ajv.compile(JSON.parse(await readFile(join(root, "fixtures/schema.json"), "utf8")));
for (const file of (await readdir(join(root, "fixtures"))).filter((f) => f.endsWith(".json") && f !== "schema.json")) {
  const fixture = JSON.parse(await readFile(join(root, "fixtures", file), "utf8"));
  if (!validate(fixture)) failures.push(`fixtures/${file}: ${ajv.errorsText(validate.errors)}`);
  if (`${fixture.component}.json` !== file) failures.push(`fixtures/${file}: component is "${fixture.component}"`);
}

// 2. Icon names
for (const name of JSON.parse(await readFile(join(root, "icons/icons.json"), "utf8"))) {
  if (!existsSync(join(root, "node_modules/lucide-static/icons", `${name}.svg`))) {
    failures.push(`icons/icons.json: "${name}" is not a Lucide icon`);
  }
}

// 3. Committed build outputs
async function files(dir) {
  if (!existsSync(dir)) return [];
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries.filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name));
}
const fresh = await mkdtemp(join(tmpdir(), "ui-foundation-"));
execFileSync("node", [join(root, "scripts/build.mjs"), fresh], { stdio: "inherit" });
for (const path of ["js/dist", "docs"]) {
  const expected = (await files(join(fresh, path))).map((f) => relative(fresh, f)).sort();
  const actual = (await files(join(root, path))).map((f) => relative(root, f)).sort();
  if (expected.join() !== actual.join()) failures.push(`${path}: files differ from a fresh build; run npm run build`);
}
for (const path of [
  ...(await files(join(fresh, "js/dist"))),
  ...(await files(join(fresh, "docs"))),
  join(fresh, "icons/sprite.svg"),
  join(fresh, "icons/LICENSE-lucide"),
]) {
  const name = relative(fresh, path);
  const committed = join(root, name);
  if (!existsSync(committed) || (await readFile(committed, "utf8")) !== (await readFile(path, "utf8"))) {
    failures.push(`${name}: differs from a fresh build; run npm run build`);
  }
}

// 4. ui.css compiles
const input = join(fresh, "input.css");
const output = join(fresh, "output.css");
await writeFile(input, `@import "${join(root, "css/ui.css")}";\n@source "${join(root, "test/probe.html")}";\n`);
execFileSync(join(root, "node_modules/.bin/tailwindcss"), ["-i", input, "-o", output], { stdio: "pipe" });
const css = await readFile(output, "utf8");
for (const expected of ['[data-theme="foundation"]', '[data-theme="foundation-dark"]', ".text-ink-muted", ".bg-surface-raised"]) {
  if (!css.includes(expected)) failures.push(`css/ui.css: compiled output has no ${expected}`);
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("check: fixtures, icon names, build outputs and ui.css are valid");
