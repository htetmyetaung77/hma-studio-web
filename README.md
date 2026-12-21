# Player5 Studio

An English and Burmese portfolio for Player5 Studio. Project listings and social links are in `src/_data/studio.json`.

## Run locally

Requires Node.js 18 or newer.

```sh
npm ci
npm start
```

Run `npm run build` to generate `_site/` for static hosting. For Vercel, use this folder as the project root. The included `vercel.json` configures the build and output directory. Review a Vercel preview deployment before promoting it to production. Keep the existing project if retaining its Vercel address. This is a replacement design, not a copy of the existing site's original repository.

## Maintenance

- Edit homepage sections in `src/index.njk` and shared navigation and metadata in `src/_includes/base.njk`.
- Static assets and licensed local font files are in `src/assets/`.
- PWA icons (`src/assets/icon-192.png`, `icon-512.png`) are generated at build time by `scripts/generate-icons.mjs` (pure Node.js, no extra dependencies) and are not committed; the design matches `src/assets/favicon.svg`.
- The service worker caches the portfolio shell, not external project pages. After shell changes, bump its cache ID in `src/sw.js`.
- The install button appears only when the browser offers its native install prompt. Other browsers may offer installation through their own menu.
