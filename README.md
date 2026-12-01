# ТАНДЕМ — сайт

Static site on Astro (decision D-41 in the project docs). Trial build: home page only; forms, reviews and the lead server come later.

| Command | What it does |
|---|---|
| `npm install` | install dependencies |
| `npm run dev` | local server at http://localhost:4321 |
| `npm run build` | static build to `dist/` |

- Pages: `src/pages/`; shared shell: `src/layouts/Base.astro`.
- Data (prices, contacts): `src/data/`. Line drawings: `src/drawings/` (source: `design/drawings/` in the project folder).
- Indexing is off unless `PUBLIC_INDEXABLE=true` is set at build time (only on the real host).
- Every push to `main` publishes a noindex preview to GitHub Pages (`.github/workflows/pages.yml`).
