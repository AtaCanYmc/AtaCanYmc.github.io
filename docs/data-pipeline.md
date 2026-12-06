# Data Pipeline

Project and package metadata is collected ahead of time into `src/data/portfolio.json` so the deployed site remains static and independent of external registry availability.

## Inputs and Outputs

- **Manual configuration (`src/data/featured.json`):** Defines project categories, hidden repositories, npm/PyPI package seeds, curated Homebrew formulas, and media paths.
- **Generated snapshot (`src/data/portfolio.json`):** Written exclusively by `scripts/sync-portfolio.mjs`. Do not edit by hand.

## Local Commands

Validate the committed snapshot offline:

```sh
make validate
```

Run a full live sync (requires `GITHUB_TOKEN` or an authenticated `gh` CLI session):

```sh
make sync
```

Missing download statistics are recorded in `sourceErrors` rather than guessed. The snapshot file is rewritten only when content changes (ignoring `generatedAt`).

## Scheduled Publishing

`.github/workflows/sync-and-deploy.yml` runs daily at `03:17 UTC`, on GitHub release publication, and on manual dispatch. It commits `src/data/portfolio.json` only when data changes, then builds and deploys `dist/` to GitHub Pages.
