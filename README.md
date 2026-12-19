# Vibrol website (test version)

Plain HTML and CSS, built by a small script with no dependencies.

## Where things are

| What | File |
|---|---|
| Colours, fonts, sizes, spacing | `src/assets/css/tokens.css` |
| Layout and components | `src/assets/css/site.css` |
| Menu, contact details, address | `src/site.json` |
| Pages | `src/pages/<slug>.html` (`index.html` = home) |
| Images, logos, fonts | `src/assets/` |
| Builder | `build.mjs` |

## Adding a page

1. Add `{ "label": "Name", "slug": "name" }` to the menu in `src/site.json`.
2. Create `src/pages/name.html` starting with a settings block:
   `<!--{ "title": "...", "description": "..." }-->`

A menu entry with no page file gets a placeholder page.

## Build

```
node build.mjs                      # local test build into dist/
BASE=/website-test node build.mjs   # GitHub Pages test build
TEST=0 node build.mjs               # production build (indexable, no test banner or design panel)
```

The test build is set to noindex and adds a "Design" panel for trying colours and fonts live.
Every push to `main` publishes the test site to GitHub Pages.
