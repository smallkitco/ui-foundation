import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

// Compiles css/ui.css as an app would, with a few class names in use. Vitest runs from the repository root.
const dir = mkdtempSync(join(tmpdir(), "ui-foundation-"));
const input = join(dir, "input.css");
writeFileSync(
  input,
  `@import "${resolve("css/ui.css")}";\n@source inline("bg-base-100 text-base-content bg-surface-raised text-ink-muted text-ink-faint bg-overlay btn btn-primary");\n`
);
const css = execFileSync(resolve("node_modules/.bin/tailwindcss"), ["-i", input], { encoding: "utf8", stdio: "pipe" });

afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("ui.css", () => {
  it("defines both DaisyUI themes", () => {
    expect(css).toContain('[data-theme="foundation"]');
    expect(css).toContain('[data-theme="foundation-dark"]');
  });

  it("generates the token utilities and DaisyUI components in use", () => {
    for (const selector of [".bg-surface-raised", ".text-ink-muted", ".text-ink-faint", ".bg-overlay", ".btn-primary"]) {
      expect(css).toContain(selector);
    }
  });
});
