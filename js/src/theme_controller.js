import { Controller } from "@hotwired/stimulus";
import { CHOICES, COOKIE, applyChoice, darkQuery, readChoice } from "./themes.js";

// The theme choice: Light, Dark or System.
//
//   <div role="group" aria-label="Theme" data-controller="theme" data-theme-cookie-domain-value=".example.com">
//     <button role="menuitemradio" data-theme-target="option" data-action="theme#select" data-theme-choice-param="dark">Dark</button>
//   </div>
//
// Selecting a choice applies it to the html element and stores it in the ui_theme cookie, so every page and
// subdomain under the cookie domain renders with it. System follows the operating system setting. Each option
// needs a checkable role (menuitemradio inside a menu) for its aria-checked state to be announced.
//
// When the applied theme changes, the controller dispatches `theme:changed` on document, with
// `detail: { dark }`, so anything that draws with its own colours (charts, canvases) can redraw.
export default class extends Controller {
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
}
