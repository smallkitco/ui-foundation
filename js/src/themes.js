// The DaisyUI theme for each resolved choice, and the cookie that stores the choice.
export const THEMES = { light: "foundation", dark: "foundation-dark" };
export const CHOICES = ["light", "dark", "system"];
export const COOKIE = "ui_theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";

export function darkQuery() {
  return window.matchMedia(DARK_QUERY);
}

export function readChoice() {
  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]*)`));
  return match && CHOICES.includes(match[1]) ? match[1] : "system";
}

// Sets data-theme and the dark class on the html element for a choice.
export function applyChoice(choice) {
  const dark = choice === "dark" || (choice === "system" && darkQuery().matches);
  const root = document.documentElement;
  root.dataset.theme = dark ? THEMES.dark : THEMES.light;
  root.classList.toggle("dark", dark);
}
