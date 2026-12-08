---
paths:
  - "src/**"
---

# Architecture

Follow Feature-Sliced Design strictly.

## Layers and imports

- Import only from layers strictly below: route → `app` → `_pages` → `widgets` → `shared`.
- Never import between slices of the same layer.
- Use the `@/` alias between layers and relative imports within the same slice or layer.

## Routes and pages

- Route files in `src/pages` stay thin: they wrap the page slice in `BaseLayout` and pass page metadata (`title`, `canonical`) only when it differs from the layout defaults.
- Page slices in `src/_pages` contain only page content and never import from `app`.
- To add a page, create `src/_pages/<slice>/ui/<Name>Page.astro` with an `index.ts`, then a route file in `src/pages`.

## Public API

- Every slice has a single `index.ts` at its root; segments inside a slice have none.
- Layers without slices (`app`, `shared`) have one `index.ts` per segment; component folders inside a segment have none.
- Use explicit named re-exports; never use `export *`.
