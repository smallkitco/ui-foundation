// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";

// The built script, as apps inline it. Vitest runs from the repository root.
const script = readFileSync(resolve("js/dist/head.min.js"), "utf8");

function run({ cookie, systemDark }) {
  document.cookie = "ui_theme=; Max-Age=0; Path=/";
  if (cookie) document.cookie = `ui_theme=${cookie}; Path=/`;
  window.matchMedia = () => ({ matches: systemDark });
  new Function(script)();
  const root = document.documentElement;
  return { theme: root.dataset.theme, dark: root.classList.contains("dark") };
}

describe("head script", () => {
  beforeEach(() => {
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.classList.remove("dark");
  });

  it.each([
    { cookie: "dark", systemDark: false, theme: "foundation-dark", dark: true },
    { cookie: "light", systemDark: true, theme: "foundation", dark: false },
    { cookie: "system", systemDark: true, theme: "foundation-dark", dark: true },
    { cookie: "system", systemDark: false, theme: "foundation", dark: false },
    { cookie: undefined, systemDark: true, theme: "foundation-dark", dark: true },
    { cookie: undefined, systemDark: false, theme: "foundation", dark: false },
    { cookie: "unknown", systemDark: false, theme: "foundation", dark: false },
  ])("cookie $cookie with a dark system setting $systemDark", ({ cookie, systemDark, theme, dark }) => {
    expect(run({ cookie, systemDark })).toEqual({ theme, dark });
  });
});
