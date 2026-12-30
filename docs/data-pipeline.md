# Data pipeline

[Back to README](../README.md)

Two scripts collect data before the build. Each validates its result before writing and leaves the file alone when only `generatedAt` would change.

| Snapshot | Script | Sources |
| :--- | :--- | :--- |
| `src/data/portfolio.json` | `scripts/sync-portfolio.mjs` | GitHub, npm, PyPI, and `src/data/featured.json` |
| `src/data/resume.json` | `scripts/sync-resume.mjs` | Reactive Resume |

Never edit a snapshot by hand.

## Project snapshot

`src/data/featured.json` holds the editorial decisions: project fields, hidden repositories, npm and PyPI package seeds, Homebrew formulas, and media paths.

### Headlines

The `headlines` key holds the sentences that open the page, in display order. Each key is a repository name in lowercase. The page reads them directly, so a changed sentence needs a build but no sync. A sentence is skipped when its repository is missing from the snapshot or hidden.

Check the committed snapshot without network access:

```sh
make validate
```

Refresh it from the live registries. This needs `GITHUB_TOKEN` or an authenticated `gh` session:

```sh
make sync
```

Unavailable download statistics are listed in `sourceErrors`. They are never estimated.

The sync also downloads GitHub's preview card for each categorized repository into `public/og/`. The page does not show these cards, because they repeat the project text. Covers and videos supplied by the owner through the `media` key are shown inside the project row.

## Resume snapshot

Check the committed snapshot without network access:

```sh
npm run sync:resume -- --validate
```

A live refresh uses these variables. The `resume` key in `featured.json` supplies fallbacks for the public values.

| Variable | Purpose |
| :--- | :--- |
| `RXRESUME_API_KEY` | API key. Store it as a repository secret. |
| `RXRESUME_RESUME_ID` | Resume to read. Store it as a repository secret. |
| `RXRESUME_URL` | Reactive Resume instance. Store it as a repository variable. |

## Scheduled publishing

| Workflow | Runs | Commits |
| :--- | :--- | :--- |
| `sync-and-deploy.yml` | Daily at 03:17 UTC, on a published release, or manually | `portfolio.json` and `public/og/` when changed |
| `sync-resume.yml` | Mondays at 04:00 UTC, or manually | `resume.json` when changed |

npm and PyPI cannot trigger this repository, so new package versions appear after the next daily run or a manual run.

## Repository settings

- **Pages:** set the source to GitHub Actions under Settings, Pages, Build and deployment.
- **Domain:** `public/CNAME` declares `atacanymc.com.tr`. DNS records and the custom domain in the Pages settings are configured separately.
- **Security reports:** enable private vulnerability reporting for the link in [SECURITY.md](../SECURITY.md) to accept reports.
