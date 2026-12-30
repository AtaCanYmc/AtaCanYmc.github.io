# AGENTS.md

Single-page Astro portfolio, statically built and deployed to GitHub Pages. Displayed data comes from committed snapshots: `src/data/portfolio.json` (projects, generated from registries by `scripts/sync-portfolio.mjs`) and `src/data/resume.json` (experience and education, generated from Reactive Resume by `scripts/sync-resume.mjs`). The deployed site must never call GitHub/npm/PyPI/Reactive Resume at runtime.

## Commands

Node `>=22.23.4` (`package.json`); CI uses Node 22. Use `npm ci` (lockfile is committed).

- `npm run dev` — dev server on port 4321. For background use: `npm run dev -- --background`, then `npx astro dev stop|status|logs`.
- `npm run check` — Astro template + TypeScript diagnostics (`astro check`, strict tsconfig).
- `npm run sync -- --validate` — offline check of the committed project snapshot. Needs no network or token.
- `npm run sync:resume -- --validate` — offline check of the committed resume snapshot.
- `npm run build` — static build into `dist/`.

There is no lint or test suite. CI (`.github/workflows/ci.yml`) runs `check` → `sync -- --validate` → `build`; run the same order before finishing.

## Data pipeline

- Edit `src/data/featured.json` (project categories, hidden repos, npm/PyPI seeds, Homebrew entries, media). Never hand-edit `src/data/portfolio.json`; the sync script owns it and validation rejects malformed output.
- The checked-in snapshots are populated by the sync workflows. When a snapshot has `generatedAt: null`, the page renders "pending" states; do not fabricate entries to make it look populated.
- Full sync needs a token and hits live registries: `GITHUB_TOKEN="$(gh auth token)" npm run sync`. Missing download stats are recorded in `sourceErrors`, not guessed; the snapshot is only rewritten when content changes (ignoring `generatedAt`).
- `.github/workflows/sync-and-deploy.yml` syncs daily at 03:17 UTC, on release, and on manual dispatch, commits a changed snapshot, then deploys. Pushes to `main` do not deploy.
- Resume: `npm run sync:resume` reads `RXRESUME_*` env vars (`RXRESUME_API_KEY`, `RXRESUME_RESUME_ID`, `RXRESUME_URL`, …) with fallbacks in the `resume` key of `featured.json`. Never hand-edit `src/data/resume.json`. `.github/workflows/sync-resume.yml` syncs Mondays at 04:00 UTC and on manual dispatch, commits a changed snapshot, then deploys.

## Code map

- `src/pages/index.astro` — the entire page; imports both JSON snapshots directly at build time and hardcodes the copy.
- `src/clusters.ts` — order, number and label of the project clusters, shared by the page and `llms.txt`.
- `src/pages/404.astro`, `sitemap.xml.ts`, `llms.txt.ts` — 404 page and build-time endpoints generated from the snapshots.
- `src/layouts/BaseLayout.astro` — head/fonts, inline theme init, theme toggle, copy-command handlers. Fonts are self-hosted through `@fontsource-variable`.
- `src/components/NetworkMap.astro`, `Station.astro` — hero map and project row.
- `src/components/CommandPalette.tsx` — the only hydrated React component (`client:load`); ⌘K palette and install-command copy.
- `src/types/portfolio.ts`, `src/types/resume.ts` — snapshot types; `ClusterId` must stay in sync with the sync script and `src/clusters.ts`.
- `src/styles/global.css` — `@import "tailwindcss"` (Tailwind v4) plus most styling as hand-written CSS. There is no `tailwind.config.*`; the Vite plugin is configured in `astro.config.mjs`.

## Conventions

- Adding a category touches three places: `clusterIds` in `scripts/sync-portfolio.mjs`, `ClusterId` in `src/types/portfolio.ts`, and `clusters` in `src/clusters.ts`. `routes` in `NetworkMap.astro` and the `--<id>` color and `[data-line]` rule in `global.css` are also needed.
- Motion must stay gated on `prefers-reduced-motion`; the hero map draw-in is the only motion not triggered by the user. Follow the color, typography, and motion rules in `DESIGN.md`.
- Project cover/video assets must come from the owner; omit missing media instead of inventing screenshots.
- Use Conventional Commits (`feat:`, `fix:`, `chore:`). Never commit tokens or paste them into issues/PRs.
