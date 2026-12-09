# Contributing

## What belongs here

This repository is public. It holds only the parts of a design system that do not depend on any one app:

- Tokens, themes, icons and behaviour scripts.
- Components and screens stay in the app that renders them, with their own tests.
- Docs use neutral example content ("Save", "Item name", "Active"), never product data.
- No internal URLs, host names, product rules or customer information.

Reviewers check these rules on every pull request.

## Adding an icon

Add the Lucide name to `icons/icons.json`, then run `npm run build`. The build fails if the name is not in the pinned `lucide-static`.

## Upgrading DaisyUI

Change the version in `scripts/vendor-daisyui.mjs`, run `npm run vendor:daisyui`, commit `css/vendor/`, and name the version in `CHANGELOG.md`.

## Built files

`js/dist/`, `icons/sprite.svg`, `icons/LICENSE-lucide` and `docs/` are committed. CI runs `npm run build` and fails if the result differs from what is committed; run `npm run build` and commit the result.

## Releasing

1. In one pull request, set the new version in `package.json` and add its entry to `CHANGELOG.md`.
2. After it is merged, create the tag and the release:

   ```sh
   gh release create v<version> -R smallkitco/ui-foundation --target main --title v<version> --notes "<the CHANGELOG entry>"
   ```

A removed or renamed token, theme, icon or script is a minor version before 1.0 and a major version after it.
