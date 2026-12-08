# Conventions

## Formatting

- Use Prettier defaults; do not add style options.
- Order imports as side-effect CSS, external modules, then internal modules by FSD layer, with a blank line between groups.
- Separate logical groups with blank lines in frontmatter, `<head>` and config files.

## Readability

- Split function bodies into logical blocks with blank lines; leave a blank line after a group of declarations and before `return`.
- Name values that are reused or meant to be tuned as constants; leave one-off numbers inline under a comment that explains them.
- Document module-level functions and constants with JSDoc (`/** */`); describe parameters with `@param` without repeating their TypeScript types.
- Use `//` comments only inside functions and shaders, on their own line, starting with a capital letter, explaining a block's intent or a non-obvious reason.

## Components

- Declare component props as `interface Props`, or `type Props = HTMLAttributes<"…">` when extending HTML attributes.
- Accept `class` via `const { class: className, ...rest } = Astro.props` and merge it with `class:list`.
- Pass only placement classes (spacing, grid position) through `class`; express visual variants as explicit props.

## Content and styling

- Read the site name, title and description from `siteConfig`; never hardcode them.
- Load fonts with the Astro Fonts API and map them in the `@theme inline` block of `global.css`.
- Write UI text in sentence case.
- Use canonical Tailwind classes (`mask-[…]`, not `[mask-image:…]`; `size-full`, not `h-full w-full`).
