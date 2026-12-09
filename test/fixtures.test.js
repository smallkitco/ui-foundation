import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import Ajv from "ajv";
import { describe, expect, it } from "vitest";

// Vitest runs from the repository root.
const schema = JSON.parse(readFileSync(resolve("fixtures/schema.json"), "utf8"));
const validate = new Ajv({ allErrors: true }).compile(schema);
const files = readdirSync(resolve("fixtures")).filter((f) => f.endsWith(".json") && f !== "schema.json");

describe("fixtures", () => {
  it.each(files)("%s matches the schema and is named after its component", (file) => {
    const fixture = JSON.parse(readFileSync(resolve("fixtures", file), "utf8"));
    expect(validate(fixture), JSON.stringify(validate.errors)).toBe(true);
    expect(file).toBe(`${fixture.component}.json`);
  });
});
