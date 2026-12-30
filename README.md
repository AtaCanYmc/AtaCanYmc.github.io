# atacanymc.com.tr

[![CI](https://github.com/AtaCanYmc/AtaCanYmc.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/AtaCanYmc/AtaCanYmc.github.io/actions/workflows/ci.yml)
[![Sync and Deploy](https://github.com/AtaCanYmc/AtaCanYmc.github.io/actions/workflows/sync-and-deploy.yml/badge.svg)](https://github.com/AtaCanYmc/AtaCanYmc.github.io/actions/workflows/sync-and-deploy.yml)
[![Node.js](https://img.shields.io/badge/node-%3E%3D22.23.4-171816?style=flat-square&logo=node.js&logoColor=c8ff2e)](package.json)

The portfolio of Ata Can Yaymacı: a static Astro site whose project, package, and resume data is collected ahead of time and committed as JSON. Visitors never wait on a registry API.

**[Visit the site](https://atacanymc.com.tr/)**

<a href="https://atacanymc.com.tr/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/site-dark.jpg">
    <img src="docs/assets/site-light.jpg" alt="Portfolio home page listing projects as large sentences, starting with Play Werewolf on everyone's phone" width="100%">
  </picture>
</a>

## Contents

- [What it does](#what-it-does)
- [Quick start](#quick-start)
- [How data reaches the page](#how-data-reaches-the-page)
- [Commands](#commands)
- [Project layout](#project-layout)
- [Deployment](#deployment)
- [Documentation](#documentation)
- [License](#license)

## What it does

- Opens with one sentence per project that says what it does.
- Indexes public GitHub repositories in four fields: agents, serverless, hardware, and developer tooling.
- Lists npm, PyPI, and Homebrew packages with versions, install commands, and monthly downloads where the registry reports them.
- Shows experience and education synchronized from [Reactive Resume](https://rxresu.me).
- Opens a command palette with `⌘K` or `Ctrl K` to find a project or copy an install command.
- Generates [`sitemap.xml`](https://atacanymc.com.tr/sitemap.xml) and [`llms.txt`](https://atacanymc.com.tr/llms.txt) from the same data on every build.

## Quick start

Requires Node.js `>=22.23.4`. No token or network access to the registries is needed, because the data snapshots are committed.

```sh
git clone https://github.com/AtaCanYmc/AtaCanYmc.github.io.git
cd AtaCanYmc.github.io
npm ci
npm run dev
```

The site is served at `http://localhost:4321`.

## How data reaches the page

```mermaid
flowchart LR
    GitHub["GitHub API"] --> Portfolio["sync-portfolio.mjs"]
    Registries["npm and PyPI"] --> Portfolio
    Editorial["featured.json"] --> Portfolio
    Resume["Reactive Resume"] --> ResumeSync["sync-resume.mjs"]
    Portfolio -->|"validate, then write"| PortfolioData["portfolio.json"]
    ResumeSync -->|"validate, then write"| ResumeData["resume.json"]
    PortfolioData --> Build["astro build"]
    ResumeData --> Build
    Build --> Pages["GitHub Pages"]
```

To change what the site shows, edit [`src/data/featured.json`](src/data/featured.json). It holds the opening sentences, project fields, hidden repositories, package seeds, Homebrew formulas, and media paths. Do not edit `portfolio.json` or `resume.json` by hand. The sync scripts own both files.

Missing download counts are recorded as unavailable. They are never estimated.

## Commands

Run `make help` for the full list.

| Command | Result |
| :--- | :--- |
| `make dev` | Starts the development server on port 4321. |
| `make check` | Runs Astro and TypeScript diagnostics. |
| `make validate` | Checks the committed project snapshot offline. |
| `make build` | Writes the static site to `dist/`. |
| `make ci` | Runs `check`, `validate`, and `build` in order. |
| `make sync` | Refreshes project data. Uses `GITHUB_TOKEN`, or the GitHub CLI login. |
| `npm run sync:resume` | Refreshes resume data. Reads the `RXRESUME_*` variables in the [data pipeline guide](docs/data-pipeline.md#resume-snapshot). |

## Project layout

```text
scripts/            Sync and validation scripts, one per snapshot
src/data/           Editorial settings and generated snapshots
src/pages/          Home page, 404 page, sitemap.xml, and llms.txt
src/layouts/        Document head, theme, and page behavior
src/components/     Command palette, the only hydrated component
src/styles/         Design tokens and layout rules
public/             Static files, including the social share card
docs/               Architecture, Astro, and data pipeline guides
```

## Deployment

Pushing to `main` runs CI but does not deploy. Two workflows publish the site:

| Workflow | Runs | Deploys |
| :--- | :--- | :--- |
| [`sync-and-deploy.yml`](.github/workflows/sync-and-deploy.yml) | Daily at 03:17 UTC, on a published release, or manually | Always |
| [`sync-resume.yml`](.github/workflows/sync-resume.yml) | Mondays at 04:00 UTC, or manually | When resume data changed, or when run manually |

To publish a merged change immediately:

```sh
gh workflow run sync-and-deploy.yml
```

Repository and domain settings are covered in the [data pipeline guide](docs/data-pipeline.md#repository-settings).

## Documentation

| Document | Covers |
| :--- | :--- |
| [Architecture](docs/architecture.md) | File responsibilities, build outputs, and runtime requests |
| [Data pipeline](docs/data-pipeline.md) | Snapshots, sync configuration, and publishing |
| [Astro setup](docs/astro.md) | Configuration, styling, and the share card |
| [Design](DESIGN.md) | The sentence-led idea, color, typography, and motion |
| [Contributing](CONTRIBUTING.md) | Local checks, commits, and pull requests |
| [Security](SECURITY.md) | Reporting a vulnerability |
| [Roadmap](ROADMAP.md) | Shipped and planned work |

## License

No reuse license is granted. Default copyright protections apply to the code, text, and media in this repository.
