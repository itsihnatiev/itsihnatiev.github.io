# Personal website

Built with [Astro](https://astro.build), [Tailwind CSS](https://tailwindcss.com) and TypeScript, deployed to GitHub Pages.

## Requirements

- Node.js 26 (see `.nvmrc`)

## Getting started

```sh
nvm use
npm install
npm run dev
```

The dev server runs at http://localhost:4321.

## Scripts

| Command                | Description                          |
| :--------------------- | :----------------------------------- |
| `npm run dev`          | Start the dev server                 |
| `npm run build`        | Build the site to `dist/`            |
| `npm run preview`      | Preview the production build         |
| `npm run check`        | Type-check the project               |
| `npm run format`       | Format all files with Prettier       |
| `npm run format:check` | Check formatting without changing it |

## Project structure

The code follows [Feature-Sliced Design](https://feature-sliced.design), adapted for Astro as described in the [official guide](https://feature-sliced.design/docs/guides/tech/with-astro).

```text
src/
├── pages/     # Astro routes (thin entry points)
├── app/       # Layouts and global styles
├── _pages/    # FSD pages layer (page content)
├── widgets/   # Page sections (header, footer)
└── shared/    # Reusable UI and config
```

Site name, page title template and description are set in `src/shared/config/site.ts`. Static files such as icons and `robots.txt` live in `public/`.

## Deployment

Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which type-checks, builds and publishes the site to GitHub Pages.
