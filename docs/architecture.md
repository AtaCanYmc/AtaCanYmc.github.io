# Architecture

[Back to README](../README.md)

The site is one statically built Astro page on GitHub Pages. Every project, package, and resume entry is in the HTML at build time.

## File responsibilities

| Path | Responsibility |
| :--- | :--- |
| `src/pages/index.astro` | Home page. Reads both snapshots at build time. |
| `src/pages/404.astro` | Page served by GitHub Pages for unknown addresses. |
| `src/pages/sitemap.xml.ts` | Builds `sitemap.xml`, dated by the newest snapshot. |
| `src/pages/llms.txt.ts` | Builds `llms.txt` from categorized repositories and all packages. |
| `src/clusters.ts` | Order, number, and label of the four project fields. |
| `src/layouts/BaseLayout.astro` | Document head, share metadata, theme, filters, and copy handlers. |
| `src/components/NetworkMap.astro` | Hero map. Places the first six projects of each field on its line. |
| `src/components/Station.astro` | One project row. |
| `src/components/CommandPalette.tsx` | Command palette. The only hydrated React component. |
| `src/styles/global.css` | Tailwind CSS v4 entry, design tokens, and layout rules. |
| `src/types/` | TypeScript types for both snapshots. |
| `scripts/sync-portfolio.mjs` | Fetches and validates `src/data/portfolio.json`. |
| `scripts/sync-resume.mjs` | Fetches and validates `src/data/resume.json`. |

## Requests made by the browser

The browser never calls the GitHub API, npm, PyPI, or Reactive Resume. Fonts are served from the site. The only third-party request is the profile photo from `github.com/AtaCanYmc.png`, and the page works without it.

## Add a project field

Three files must agree on the field identifier:

1. `clusterIds` in `scripts/sync-portfolio.mjs`
2. `ClusterId` in `src/types/portfolio.ts`
3. `clusters` in `src/clusters.ts`

The field also needs a drawn route and a color:

- `routes` in `src/components/NetworkMap.astro`. `npm run check` fails until it exists.
- A `--<id>` token for both themes and a `[data-line]` rule in `src/styles/global.css`.
