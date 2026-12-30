# Astro setup

[Back to README](../README.md)

The site uses Astro 7 with static output, React 19 for one component, and Tailwind CSS v4.

## Configuration

[astro.config.mjs](../astro.config.mjs) sets:

| Option | Value |
| :--- | :--- |
| `site` | `https://atacanymc.com.tr`, used for canonical, share, and sitemap URLs |
| `integrations` | `@astrojs/react` |
| `output` | `static` |
| `vite.plugins` | `@tailwindcss/vite` |

There is no `tailwind.config.*` file. `src/styles/global.css` imports Tailwind and holds the design tokens.

## Share card

`public/social-card.png` is the 1200 by 630 image shown when the site is shared. Its source is [docs/assets/social-card.html](assets/social-card.html). After editing the source, render it with Chrome. On macOS:

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --allow-file-access-from-files --hide-scrollbars \
  --window-size=1200,630 --virtual-time-budget=5000 \
  --screenshot=public/social-card.png "file://$PWD/docs/assets/social-card.html"
```

## Check the production build

The 404 page, `sitemap.xml`, and `llms.txt` are part of the build output. Preview them with:

```sh
make preview
```
