# Astro Setup

The site uses Astro 7 (`output: 'static'`) with React 19 islands and Tailwind CSS v4.

## Configuration

[astro.config.mjs](../astro.config.mjs) defines:

- `site`: `https://atacanymc.com.tr`
- `integrations`: `@astrojs/react`
- `output`: `static`
- `vite.plugins`: `@tailwindcss/vite`

## Islands and Styling

- **Static-first:** All pages and project sections render at build time in `src/pages/index.astro` and `src/layouts/BaseLayout.astro`.
- **Single React island:** `src/components/CommandPalette.tsx` is hydrated with `client:load` for the `⌘K` search palette and install-command copy.
- **Tailwind CSS v4:** Imported via `@import "tailwindcss";` in `src/styles/global.css` without a `tailwind.config.*` file.

## Commands

```sh
make dev     # Start local dev server on port 4321
make check   # Run astro check (TypeScript + template diagnostics)
make build   # Build static output into dist/
make preview # Preview dist/ locally
```
