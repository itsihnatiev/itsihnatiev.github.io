# Conventions

## Formatting

- Use Prettier defaults; do not add style options.
- Order imports as side-effect CSS, external modules, then internal modules by FSD layer, with a blank line between groups.
- Separate logical groups with blank lines in frontmatter, `<head>` and config files.

## Components

- Declare component props as `interface Props`, or `type Props = HTMLAttributes<"…">` when extending HTML attributes.
- Accept `class` via `const { class: className, ...rest } = Astro.props` and merge it with `class:list`.
- Pass only placement classes (spacing, grid position) through `class`; express visual variants as explicit props.

## Content and styling

- Read the site name, title and description from `siteConfig`; never hardcode them.
- Load fonts with the Astro Fonts API and map them in the `@theme inline` block of `global.css`.
- Write UI text in sentence case.
