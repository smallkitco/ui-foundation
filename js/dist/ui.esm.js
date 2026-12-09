// js/src/theme_controller.js
import { Controller } from "@hotwired/stimulus";

// js/src/themes.js
var THEMES = { light: "foundation", dark: "foundation-dark" };
var CHOICES = ["light", "dark", "system"];
var COOKIE = "ui_theme";
var DARK_QUERY = "(prefers-color-scheme: dark)";
function darkQuery() {
  return window.matchMedia(DARK_QUERY);
}
function readChoice() {
  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]*)`));
  return match && CHOICES.includes(match[1]) ? match[1] : "system";
}
function applyChoice(choice) {
  const dark = choice === "dark" || choice === "system" && darkQuery().matches;
  const root = document.documentElement;
  root.dataset.theme = dark ? THEMES.dark : THEMES.light;
  root.classList.toggle("dark", dark);
}

// js/src/theme_controller.js
var theme_controller_default = class extends Controller {
  static values = { choice: String, cookieDomain: String };
  static targets = ["option"];
  connect() {
    this.query = darkQuery();
    this.followSystem = () => {
      if (this.choice === "system") this.applyAndAnnounce(this.choice);
    };
    this.query.addEventListener("change", this.followSystem);
    this.choice = CHOICES.includes(this.choiceValue) ? this.choiceValue : readChoice();
    applyChoice(this.choice);
    this.markOptions();
  }
  disconnect() {
    this.query.removeEventListener("change", this.followSystem);
  }
  select({ params: { choice } }) {
    if (!CHOICES.includes(choice)) return;
    this.choice = choice;
    this.applyAndAnnounce(choice);
    this.writeCookie(choice);
    this.markOptions();
  }
  applyAndAnnounce(choice) {
    applyChoice(choice);
    const dark = document.documentElement.classList.contains("dark");
    document.dispatchEvent(new CustomEvent("theme:changed", { detail: { dark } }));
  }
  writeCookie(choice) {
    let cookie = `${COOKIE}=${choice}; Path=/; Max-Age=31536000; SameSite=Lax`;
    if (this.cookieDomainValue) cookie += `; Domain=${this.cookieDomainValue}`;
    if (window.location.protocol === "https:") cookie += "; Secure";
    document.cookie = cookie;
  }
  markOptions() {
    this.optionTargets.forEach((option) => {
      option.setAttribute("aria-checked", String(option.dataset.themeChoiceParam === this.choice));
    });
  }
};
export {
  COOKIE,
  THEMES,
  theme_controller_default as ThemeController
};
