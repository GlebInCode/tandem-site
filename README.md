# ТАНДЕМ — сайт

Static site on Astro (decision D-41 in the project docs). Trial build: home page only; forms, reviews and the lead server come later.

| Command | What it does |
|---|---|
| `npm install` | install dependencies |
| `npm run dev` | local server at http://localhost:4321 |
| `npm run build` | static build to `dist/` |

- Pages: `src/pages/`; shared shell: `src/layouts/Base.astro`.
- Data (prices, towns, contacts): `src/data/`. Images: `public/img/` (brand marks in `public/img/brand/`). Style rules: `docs/site/design-system.md` in the project folder (D-42).
- Indexing is off unless `PUBLIC_INDEXABLE=true` is set at build time (only on the real host).
- Every push to `main` publishes a noindex preview to GitHub Pages (`.github/workflows/pages.yml`): the client link and `/test-7q4m/` get the same full build (D-75).

Live forms (PR C): `npm run build:prod` sets `PUBLIC_API=/api`, so the three forms post to the lead server (`server/`). Set `PUBLIC_CAPTCHA_SITEKEY` for the invisible SmartCaptcha (unset = no captcha script). A preview build has neither and keeps the trial message. Local end-to-end: `server/README.md` → «Local end-to-end» (`npm run build:local`, `npm run serve:local`).
