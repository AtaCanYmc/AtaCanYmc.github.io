# Roadmap

Milestones for the portfolio site and its registry and resume synchronization pipelines. Shipped items describe what is in `main`; planned items are candidates, not commitments.

## v1.0 — Foundation and Static Pipeline (Shipped, Dec 2026)

- Static Astro 7 build with a React 19 `CommandPalette` (`⌘K`) and Tailwind CSS v4.
- Build-time registry sync (`scripts/sync-portfolio.mjs`) for GitHub, npm, PyPI, and curated Homebrew formulas, with offline `--validate`.
- Editorial Swiss + kinetic-brutalist design system (`DESIGN.md`) with light/dark theme persistence and `prefers-reduced-motion` support.
- GitHub Actions CI (`check` → `validate` → `build`) and scheduled Pages deployment (`sync-and-deploy.yml`).

## v1.1 — Discovery, SEO, and Governance (Shipped, Dec 2026)

- Four project clusters with sticky cluster headings and a responsive project grid.
- Open Graph and Twitter Card tags, `Person` + `WebSite` JSON-LD, `robots.txt`, and `llms.txt`.
- `Makefile` task runner and `docs/` guides for architecture, Astro, and the data pipeline.

## v1.2 — Resume, Navigation, and Previews (Shipped, Dec 2026)

- Experience and education synced weekly from Reactive Resume (`scripts/sync-resume.mjs`, `sync-resume.yml`), plus a CV call to action in the hero and header.
- Repository preview images: GitHub's generated Open Graph cards are downloaded once during sync into `public/og/` and shown inline on touch screens or as a hover preview on desktop.
- Header section navigation with active-section state, skip link, and section scroll offsets under the sticky header.
- Reading order puts the project index first; project rows keep name and metadata on one line and hide zero star counts.
- Package table sorted by monthly downloads, with per-registry filters, counts, a live status for screen readers, and "Show all" toggles.
- Agent guidance in `CLAUDE.md` and `AGENTS.md`.

## v1.3 — Search and Sharing (Shipped, Dec 2026)

- `sitemap.xml` and `llms.txt` generated from the snapshots during `astro build`; `robots.txt` references the sitemap.
- Site-wide share card (`public/social-card.png`) for Open Graph and Twitter.
- A 404 page that links back to the main sections.
- Section navigation on narrow screens, and arrow-key movement in the command palette.
- Project rows no longer repeat their text in an inline GitHub card on touch screens.

## v2.0 — Network Redesign (Current)

- New design direction: fields of work are transit lines, projects are stations, and a map leads the page (`DESIGN.md`).
- Projects sorted by stars, then by recent activity, with the last update shown on each row.
- Fonts served from the site. GSAP and Lenis removed.

## v2.1 — Curation and Owner Media (Next)

- Serve the profile photo from the site itself, so the page makes no third-party requests.
- Screen-reader pass across the command palette, filters, and "Show all" toggles.
- Assign the repositories still listed under "Other public repositories" to a cluster in `src/data/featured.json`, or hide them.
- Owner-provided covers and short demo videos through the `media` key in `featured.json`, replacing the generated GitHub cards where available. `media` is empty today and no project has a video.
- Stop downloading GitHub's generated cards into `public/og/`, since the page no longer shows them.

## Later — Candidates

- Per-project detail pages, which would make per-project Open Graph cards and deep links meaningful; the site is currently a single page.
