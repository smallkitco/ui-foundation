import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const names = JSON.parse(readFileSync(new URL("../icons/icons.json", import.meta.url), "utf8"));
const sprite = readFileSync(new URL("../icons/sprite.svg", import.meta.url), "utf8");

describe("icon sprite", () => {
  it("has one symbol for each listed icon, and no others", () => {
    const ids = [...sprite.matchAll(/<symbol id="uifkit-icon-([a-z0-9-]+)" viewBox="0 0 24 24"/g)].map((m) => m[1]);
    expect(ids).toEqual(names);
  });

  it("draws every icon with the current text colour", () => {
    const symbols = sprite.match(/<symbol [^>]*>/g);
    expect(symbols).toHaveLength(names.length);
    symbols.forEach((symbol) => {
      expect(symbol).toContain('fill="none"');
      expect(symbol).toContain('stroke="currentColor"');
    });
  });
});
