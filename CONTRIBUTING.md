# Contributing

Changes should keep the site static, accessible, and buildable without registry credentials.

## Local setup

Use Node.js `>=22.23.4`.

```sh
npm ci
npm run dev
```

Before opening a pull request, run:

```sh
npm run check
npm run sync -- --validate
npm run build
```

The validation command checks the current portfolio snapshot offline. A full registry sync requires `GITHUB_TOKEN`; do not commit or paste tokens into issues or pull requests.

## Data changes

Edit `src/data/featured.json` for editorial settings, curated packages, and Homebrew formulas. The sync script generates `src/data/portfolio.json`; do not edit the generated file manually. Add project media only when the owner has provided the asset.

## Commits and pull requests

Use Conventional Commits, such as `feat: add project filter` or `fix: handle missing package metadata`. Keep pull requests focused and describe observable behavior changes. Complete the repository pull request template and include the verification commands you ran.
