# Fixtures

Each file describes one component: named cases, each with the component's inputs and the HTML it must render. Every app that wraps the component (a ViewComponent, a templ component) renders every case through its wrapper and compares the result with `html`. A changed fixture fails those tests until the wrapper matches.

Files are validated against `schema.json`.

| Field | Meaning |
| --- | --- |
| `component` | The component name, in snake case |
| `cases[].name` | The case name, in snake case |
| `cases[].args` | The wrapper's arguments; keys map one to one to the wrapper's argument names |
| `cases[].slots` | Optional. A slot name maps to an HTML string, or to an array of strings for a repeated slot |
| `cases[].html` | The expected HTML |

Ids that the markup needs are always arguments, so the expected HTML is fixed.

## Placeholders

`{{sprite}}` stands for the URL of `icons/sprite.svg` as the app serves it. The app replaces it before comparing.

## Comparison

Both sides are normalised, then compared as strings:

1. Parse the HTML as a fragment.
2. Sort each element's attributes by name.
3. Split the `class` attribute on whitespace, sort the class names and join them with single spaces.
4. Remove text nodes that contain only whitespace.
5. Serialise the fragment.
