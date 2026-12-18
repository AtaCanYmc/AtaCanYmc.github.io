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

## v1.2 — Resume, Navigation, and Previews (Current)

- Experience and education synced weekly from Reactive Resume (`scripts/sync-resume.mjs`, `sync-resume.yml`), plus a CV call to action in the hero and header.
- Repository preview images: GitHub's generated Open Graph cards are downloaded once during sync into `public/og/` and shown inline on touch screens or as a hover preview on desktop.
- Header section navigation with active-section state, skip link, and section scroll offsets under the sticky header.
- Reading order puts the project index first; project rows keep name and metadata on one line and hide zero star counts.
- Package table sorted by monthly downloads, with per-registry filters, counts, a live status for screen readers, and "Show all" toggles.
- Agent guidance in `CLAUDE.md` and `AGENTS.md`.

## v1.3 — Search and Sharing (Next)

- Generate `sitemap.xml` during `astro build`, and reference it from `robots.txt`.
- Add a site-wide `og:image` and `twitter:image` so shared links render a preview card; today the page has no share image.
- Generate `llms.txt` from the snapshots at build time so its project and package lists stay current instead of being hand-maintained.
- Full keyboard and screen-reader pass across the command palette, filters, and "Show all" toggles.

## v1.4 — Curation and Owner Media (Planned)

- Assign the repositories still listed under "Other public repositories" to a cluster in `src/data/featured.json`, or hide them.
- Owner-provided covers and short demo videos through the `media` key in `featured.json`, replacing the generated GitHub cards where available. `media` is empty today and no project has a video.
- Rank projects within a cluster by a signal beyond `featured` (for example stars, downloads, or recent activity), since nearly every curated project is marked featured.

## Later — Candidates

- Per-project detail pages, which would make per-project Open Graph cards and deep links meaningful; the site is currently a single page.
- A "last updated" indicator per project, using the `updatedAt` and `latestRelease` fields the snapshot already records.
