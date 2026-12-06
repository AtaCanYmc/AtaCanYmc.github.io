# AtaCanYmc portfolio

[![CI](https://github.com/AtaCanYmc/AtaCanYmc.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/AtaCanYmc/AtaCanYmc.github.io/actions/workflows/ci.yml)
[![Sync and Deploy](https://github.com/AtaCanYmc/AtaCanYmc.github.io/actions/workflows/sync-and-deploy.yml/badge.svg)](https://github.com/AtaCanYmc/AtaCanYmc.github.io/actions/workflows/sync-and-deploy.yml)
[![Node.js](https://img.shields.io/badge/node-%3E%3D22.23.4-171816?style=flat-square&logo=node.js&logoColor=c8ff2e)](package.json)

A static Astro portfolio that builds project metadata from GitHub, npm, PyPI, and a curated Homebrew list. The deployed site does not call registry APIs at runtime.

## Table of Contents

- [Quick Start](#quick-start)
- [Data Pipeline](#data-pipeline)
- [Development and Verification](#development-and-verification)
- [Automated Publishing](#automated-publishing)
- [Design](#design)
- [License](#license)
- [Frequently Asked Questions](#frequently-asked-questions)

## Quick Start

The project requires Node.js `>=22.23.4`.

```sh
make install
make dev
```

Or run with `npm` directly (`npm ci && npm run dev`). Astro prints the local development URL after the server starts.

## Data Pipeline

The sync script reads public metadata from GitHub, npm, and PyPI. It also reads monthly download statistics where available and merges curated Homebrew entries and editorial settings from `src/data/featured.json`.

```mermaid
flowchart LR
    GitHub["GitHub REST API"] -->|"Fetch repository metadata"| Sync["scripts/sync-portfolio.mjs"]
    npm["npm registry"] -->|"Search packages and versions"| Sync
    PyPI["PyPI and download statistics"] -->|"Fetch package metadata"| Sync
    Curated["src/data/featured.json"] -->|"Apply editorial settings"| Sync
    Sync -->|"Validate and write"| Snapshot["src/data/portfolio.json"]
    Snapshot -->|"Build static pages"| Astro["Astro site"]
    Astro -->|"Deploy dist/"| Pages["GitHub Pages"]
```

Edit `src/data/featured.json` to change featured projects, project categories, hidden repositories, package seeds, Homebrew formulas, or media paths. `src/data/portfolio.json` is generated and should not be edited by hand. Missing registry metadata is not replaced with guessed values.

GitHub API access requires `GITHUB_TOKEN` for a full sync. GitHub Actions provides a workflow token. npm and PyPI changes are discovered by the scheduled sync or a manual run. Publishing a GitHub release also starts a sync.

## Development and Verification

```sh
make ci
```

This runs `npm run check`, `npm run sync -- --validate`, and `npm run build` in sequence. Run `make help` to list all targets (`dev-bg`, `preview`, `clean`, and `sync`).

The validation command checks the checked-in snapshot without network access. To run a full sync locally, authenticate with GitHub CLI (or export `GITHUB_TOKEN`) and run:

```sh
make sync
```

Do not commit access tokens. The sync script writes the snapshot only after required registry data has been fetched and validated.

## Automated Publishing

`.github/workflows/sync-and-deploy.yml` runs daily at 03:17 UTC, on manual dispatch, and when a GitHub release is published. It commits `src/data/portfolio.json` only when the generated data changes, then builds and deploys the site.

In repository settings, choose **Settings → Pages → Build and deployment → GitHub Actions**. The workflow requires `contents: write` to commit generated data and the Pages deployment permissions declared in the workflow.

`public/CNAME` configures `atacanymc.com.tr` for GitHub Pages. DNS records must separately point the domain to GitHub Pages, and the repository's Pages settings must include the custom domain. Enable GitHub private vulnerability reporting in repository settings before using the reporting link in [SECURITY.md](SECURITY.md).

## Design

The visual direction and motion constraints are documented in [DESIGN.md](DESIGN.md).

## License

No reuse license is granted for this repository. Assume the default copyright protections apply unless the owner publishes a license.

## Frequently Asked Questions

### Why is registry data generated during the build?

The deployed site serves a static snapshot and makes no runtime calls to GitHub, npm, or PyPI. This avoids browser-side CORS requirements and makes page rendering independent of registry availability.

### Which package changes trigger a deploy?

GitHub releases trigger an immediate workflow run. npm and PyPI changes are picked up by the daily schedule or a manual run because those registries do not trigger this repository's workflow.
