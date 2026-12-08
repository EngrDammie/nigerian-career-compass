# Nigerian Career Compass

Data-driven career guidance for Nigerian secondary school leavers. Enter your WAEC grades and JAMB score and get university courses tiered as **Good Fit / Stretch / Safe Bet**, with catchment and ELDS quota adjustments built in.

## Tech stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (brand tokens in `src/styles/brand.css`)
- Matching engine in `src/lib/matching/` (pure TypeScript, unit-tested with Vitest)

## Getting started

```bash
npm install
npm run dev      # dev server at http://localhost:5173
npm test         # unit tests
npm run build    # typecheck + production build into dist/
```

## Pages

| Route | What it does |
|-------|--------------|
| `/` | Landing page |
| `/enter-grades` | WAEC grades entry (progressive disclosure, auto track detection) |
| `/preferences` | Universities, state of origin (catchment/ELDS), JAMB score |
| `/results` | Tiered course matches, cut-offs, career paths, PDF/WhatsApp/link sharing |

Results can be shared as a link: the whole profile is encoded in the URL hash (`#p=...`), so no account or database is needed.

## Deploying to Cloudflare Pages

The repo root contains the app in the `career-compass/` subfolder, so when
connecting the GitHub repo in the Cloudflare dashboard use:

| Setting | Value |
|---------|-------|
| Framework preset | Vite (or None) |
| Root directory | `career-compass` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Environment variable | `NODE_VERSION` = `22` |

SPA routing is handled by `not_found_handling: "single-page-application"` in
`wrangler.jsonc`, so every route serves `index.html` for React Router.

Alternatively, deploy manually without Git integration:

```bash
npm run build
npx wrangler pages deploy dist --project-name career-compass
```

## PWA

The app ships a web manifest and a service worker (`public/sw.js`) for offline
use. The service worker only registers in production builds.
