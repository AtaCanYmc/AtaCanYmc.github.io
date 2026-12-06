# Architecture

This site is a statically built single-page Astro application deployed to GitHub Pages. No registry or API requests are made in the browser at runtime.

## Directory Map

| Path | Responsibility |
| --- | --- |
| `src/pages/index.astro` | Main page; reads `src/data/portfolio.json` at build time and renders project clusters. |
| `src/layouts/BaseLayout.astro` | Document shell, font loading, inline theme initialization, theme toggle, and copy handlers. |
| `src/components/CommandPalette.tsx` | Only hydrated React component (`client:load`); `⌘K` search palette and install-command copy. |
| `src/scripts/motion.ts` | Lenis smooth scrolling (fine pointers only) and GSAP reveals, gated on `prefers-reduced-motion`. |
| `src/styles/global.css` | Tailwind CSS v4 entry (`@import "tailwindcss"`) and custom design tokens/layout rules. |
| `src/types/portfolio.ts` | TypeScript types for repositories, packages, and `ClusterId`. |
| `scripts/sync-portfolio.mjs` | Build-time registry fetcher and validator for `src/data/portfolio.json`. |

## Adding a Project Category

`ClusterId` must stay synchronized across three files:

1. `clusterIds` in `scripts/sync-portfolio.mjs`
2. `ClusterId` in `src/types/portfolio.ts`
3. `clusters` in `src/pages/index.astro`
