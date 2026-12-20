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
   For a dropdown item, add it to the parent's `children`, with a slug like `industries/name`.
2. Create `src/pages/name.html` (or `src/pages/industries/name.html`) starting with a settings block:
   `<!--{ "title": "...", "description": "...", "crumb": "Short name" }-->`

A menu entry with no page file gets a placeholder page. Subpages get breadcrumbs automatically.
Files in `src/static/` (such as `brochures/`) are copied to the site root.

## Build

```
node build.mjs                      # local test build into dist/
BASE=/website-test node build.mjs   # GitHub Pages test build
TEST=0 node build.mjs               # production build (indexable, no test banner or design panel)
```

The test build is set to noindex and adds a "Design" panel for trying colours and fonts live.
Every push to `main` publishes the test site to GitHub Pages.
