# Roadmap

Milestones for the portfolio site and its registry synchronization pipeline.

## v1.0 — Foundation and Static Pipeline (Shipped)

- Static Astro 7 build with React 19 `CommandPalette` (`⌘K`) and Tailwind CSS v4.
- Build-time registry synchronization (`scripts/sync-portfolio.mjs`) for GitHub, npm, PyPI, and curated Homebrew formulas.
- Editorial Swiss + Kinetic Brutalism design system (`DESIGN.md`) with light/dark theme persistence and `prefers-reduced-motion` support.
- Automated GitHub Actions CI (`check` -> `validate` -> `build`) and scheduled Pages deployment (`sync-and-deploy.yml`).

## v1.1 — Discovery, SEO, and Governance (Current)

- Compact 2-column project grid and sticky editorial header.
- Open Graph, Twitter Card, `Person` + `WebSite` JSON-LD, `robots.txt`, and `llms.txt` for search and AI answer engines.
- `Makefile` task runner and `docs/` architecture, Astro, and data-pipeline guides.

## v1.2 — Media and Visual Previews

- Owner-provided project cover images and short demo videos wired through `src/data/featured.json`.
- Automated `sitemap.xml` generation during `astro build`.
- Per-project Open Graph preview cards for shared links.
