# ui-foundation

The shared layers of a design system, for apps that build with Tailwind CSS v4 and DaisyUI 5:

| Path | Contents |
| --- | --- |
| `css/tokens.css` | Design tokens as `--uifkit-*` custom properties, light on `:root` and dark under `.dark` |
| `css/themes.css` | The DaisyUI themes `foundation` and `foundation-dark`, set from the tokens |
| `css/ui.css` | The Tailwind v4 entry: Tailwind, the tokens, DaisyUI, the themes and the token utilities |
| `css/vendor/` | DaisyUI's standalone plugin files (DaisyUI 5.8.3) |
| `icons/sprite.svg` | An SVG sprite of the Lucide icons listed in `icons/icons.json` |
| `js/dist/ui.esm.js` | The `theme` Stimulus controller |
| `js/dist/head.min.js` | A script for the document head that applies the stored theme before the page is drawn |
| `fixtures/` | The markup contract: for each component, named cases with inputs and the expected HTML |
| `docs/` | Generated reference for the icons and components |

## Tokens

Views use the DaisyUI colour names where DaisyUI has one, and the token utilities for the rest.

| Token | Meaning | Utility |
| --- | --- | --- |
| `--uifkit-surface` | Page and panel background | `bg-base-100` |
| `--uifkit-surface-raised` | Menus, popovers, dialogs | `bg-surface-raised` |
| `--uifkit-surface-sunken` | Recessed areas | `bg-base-200` |
| `--uifkit-line` | Borders and dividers | `border-base-300` |
| `--uifkit-ink` | Main text | `text-base-content` |
| `--uifkit-ink-muted` | Secondary text | `text-ink-muted` |
| `--uifkit-ink-faint` | Placeholder and disabled text | `text-ink-faint` |
| `--uifkit-accent` | Primary actions and links | `bg-primary`, `text-primary` |
| `--uifkit-accent-ink` | Text on the accent | `text-primary-content` |
| `--uifkit-success` | Success status | `text-success` |
| `--uifkit-warning` | Warning status | `text-warning` |
| `--uifkit-danger` | Errors and destructive actions | `text-error` |
| `--uifkit-overlay` | Dialog backdrop | `bg-overlay` |

The values are in `css/tokens.css`.

## Installing

```json
"dependencies": {
  "ui-foundation": "github:smallkitco/ui-foundation#v0.1.0"
}
```

The tagged commit holds the built files, so npm installs it without a build. The app provides `tailwindcss` (4.3 or later) and `@hotwired/stimulus` (3.2 or later).

## Using

CSS, in the app's Tailwind entry:

```css
@import "ui-foundation/css/ui.css";
@source "../views";
```

JavaScript:

```js
import { ThemeController } from "ui-foundation/js/dist/ui.esm.js";
application.register("theme", ThemeController);
```

The theme is selected by `data-theme` (`foundation` or `foundation-dark`) and the `dark` class on the `html` element. The choice is stored in the `ui_theme` cookie (`light`, `dark` or `system`). Inline `js/dist/head.min.js` in the document head so the theme applies before the page is drawn.

The theme choice, for example inside a menu:

```html
<div role="group" aria-label="Theme" data-controller="theme" data-theme-cookie-domain-value=".example.com">
  <button role="menuitemradio" data-theme-target="option" data-action="theme#select" data-theme-choice-param="light">Light</button>
  <button role="menuitemradio" data-theme-target="option" data-action="theme#select" data-theme-choice-param="dark">Dark</button>
  <button role="menuitemradio" data-theme-target="option" data-action="theme#select" data-theme-choice-param="system">System</button>
</div>
```

The controller sets `aria-checked` on each option, so options need a checkable role such as `menuitemradio`. When the applied theme changes, it dispatches `theme:changed` on `document` with `detail: { dark }`, so charts and canvases that draw with their own colours can redraw.

Icons:

```html
<svg class="size-4" aria-hidden="true"><use href="/path/to/sprite.svg#uifkit-icon-check"></use></svg>
```

## Developing

```sh
npm install
npm run build   # js/dist/, icons/sprite.svg, docs/
npm test        # Vitest: fixtures, ui.css, the theme controller, the head script and the sprite
```

See `CONTRIBUTING.md`.
