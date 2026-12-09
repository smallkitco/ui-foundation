// @vitest-environment jsdom
import { Application } from "@hotwired/stimulus";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeController } from "../js/src/index.js";

let systemDark;
let listeners;

function stubMatchMedia() {
  listeners = [];
  window.matchMedia = vi.fn(() => ({
    get matches() {
      return systemDark;
    },
    addEventListener: (_type, listener) => listeners.push(listener),
    removeEventListener: (_type, listener) => (listeners = listeners.filter((l) => l !== listener)),
  }));
}

function clearCookie() {
  document.cookie = "ui_theme=; Max-Age=0; Path=/";
}

function cookieWrites() {
  const writes = [];
  const descriptor = Object.getOwnPropertyDescriptor(Document.prototype, "cookie");
  vi.spyOn(document, "cookie", "set").mockImplementation((value) => {
    writes.push(value);
    descriptor.set.call(document, value);
  });
  return writes;
}

async function mount(attributes = "") {
  document.body.innerHTML = `
    <div data-controller="theme" ${attributes}>
      <button role="menuitemradio" data-theme-target="option" data-action="theme#select" data-theme-choice-param="light">Light</button>
      <button role="menuitemradio" data-theme-target="option" data-action="theme#select" data-theme-choice-param="dark">Dark</button>
      <button role="menuitemradio" data-theme-target="option" data-action="theme#select" data-theme-choice-param="system">System</button>
    </div>`;
  const application = Application.start();
  application.register("theme", ThemeController);
  await new Promise((resolve) => setTimeout(resolve, 0));
  return application;
}

function click(choice) {
  document.querySelector(`[data-theme-choice-param="${choice}"]`).click();
}

function checked() {
  return [...document.querySelectorAll("[data-theme-target='option']")]
    .filter((option) => option.getAttribute("aria-checked") === "true")
    .map((option) => option.dataset.themeChoiceParam);
}

describe("theme controller", () => {
  let application;

  beforeEach(() => {
    systemDark = false;
    stubMatchMedia();
    clearCookie();
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.classList.remove("dark");
  });

  afterEach(() => {
    application?.stop();
    vi.restoreAllMocks();
  });

  it("applies dark, light and system choices to the html element and marks the chosen option", async () => {
    application = await mount();
    const root = document.documentElement;

    click("dark");
    expect(root.dataset.theme).toBe("foundation-dark");
    expect(root.classList.contains("dark")).toBe(true);
    expect(checked()).toEqual(["dark"]);

    click("light");
    expect(root.dataset.theme).toBe("foundation");
    expect(root.classList.contains("dark")).toBe(false);
    expect(checked()).toEqual(["light"]);

    systemDark = true;
    click("system");
    expect(root.dataset.theme).toBe("foundation-dark");
    expect(root.classList.contains("dark")).toBe(true);
    expect(checked()).toEqual(["system"]);
  });

  it("writes the choice to the ui_theme cookie, with the domain when one is given", async () => {
    const writes = cookieWrites();
    application = await mount('data-theme-cookie-domain-value=".example.com"');

    click("dark");

    // The test page is on localhost, so jsdom does not store a cookie for .example.com; the written string is
    // what the browser receives.
    expect(writes.at(-1)).toBe("ui_theme=dark; Path=/; Max-Age=31536000; SameSite=Lax; Domain=.example.com");
  });

  it("writes the cookie without a domain when none is given", async () => {
    const writes = cookieWrites();
    application = await mount();

    click("light");

    expect(writes.at(-1)).toBe("ui_theme=light; Path=/; Max-Age=31536000; SameSite=Lax");
    expect(document.cookie).toContain("ui_theme=light");
  });

  it("follows the operating system setting while the choice is system", async () => {
    application = await mount('data-theme-choice-value="system"');
    expect(document.documentElement.dataset.theme).toBe("foundation");

    systemDark = true;
    listeners.forEach((listener) => listener());

    expect(document.documentElement.dataset.theme).toBe("foundation-dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("keeps an explicit choice when the operating system setting changes", async () => {
    application = await mount('data-theme-choice-value="light"');

    systemDark = true;
    listeners.forEach((listener) => listener());

    expect(document.documentElement.dataset.theme).toBe("foundation");
  });

  it("dispatches theme:changed with the applied theme on a choice and on a system change, not on connect", async () => {
    const events = [];
    const record = (event) => events.push(event.detail);
    document.addEventListener("theme:changed", record);
    application = await mount('data-theme-choice-value="system"');
    expect(events).toEqual([]);

    click("dark");
    expect(events).toEqual([{ dark: true }]);

    click("system");
    systemDark = true;
    listeners.forEach((listener) => listener());
    expect(events).toEqual([{ dark: true }, { dark: false }, { dark: true }]);

    click("light");
    listeners.forEach((listener) => listener());
    expect(events).toEqual([{ dark: true }, { dark: false }, { dark: true }, { dark: false }]);
    document.removeEventListener("theme:changed", record);
  });

  it("reads the choice from the cookie when no value is given", async () => {
    document.cookie = "ui_theme=dark; Path=/";
    application = await mount();

    expect(document.documentElement.dataset.theme).toBe("foundation-dark");
    expect(checked()).toEqual(["dark"]);
  });

  it("removes its operating system listener when disconnected", async () => {
    application = await mount();
    expect(listeners).toHaveLength(1);

    document.body.innerHTML = "";
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(listeners).toHaveLength(0);
  });
});
