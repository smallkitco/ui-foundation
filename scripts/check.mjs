// Run by `npm test` before the Vitest suite: every fixture validates against fixtures/schema.json.
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv";

const root = fileURLToPath(new URL("..", import.meta.url));
const failures = [];

const ajv = new Ajv({ allErrors: true });
const validate = ajv.compile(JSON.parse(await readFile(join(root, "fixtures/schema.json"), "utf8")));
for (const file of (await readdir(join(root, "fixtures"))).filter((f) => f.endsWith(".json") && f !== "schema.json")) {
  const fixture = JSON.parse(await readFile(join(root, "fixtures", file), "utf8"));
  if (!validate(fixture)) failures.push(`fixtures/${file}: ${ajv.errorsText(validate.errors)}`);
  if (`${fixture.component}.json` !== file) failures.push(`fixtures/${file}: component is "${fixture.component}"`);
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("check: fixtures are valid");
