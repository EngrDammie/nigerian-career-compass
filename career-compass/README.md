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

## Supabase setup (real course data)

The app works with zero configuration using bundled mock data. To serve
courses from a database instead:

1. Create a project at [supabase.com](https://supabase.com).
2. Run the migrations (SQL editor, or `supabase db push` if you use the CLI):
   - `supabase/migrations/001_universities.sql`
   - `supabase/migrations/002_courses.sql`
   - `supabase/migrations/003_institution_categories.sql`
3. Seed the data by pasting `supabase/seed.sql` into the SQL editor.
   Regenerate it any time with `npm run seed:export` (reads `src/data/`).
4. Copy `.env.example` to `.env` and fill in the values from
   **Project Settings → API**:
   ```
   VITE_SUPABASE_URL=https://<project>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon key>
   ```
5. Restart the dev server. Add the same two variables in the Cloudflare
   dashboard before deploying.

Both tables are public read-only (RLS allows `select` for everyone); writes
happen through the SQL editor or a service-role key for now.

### Adding catalogue data from official sources

Bulk data lives in `data/sources/*.json` (see `jamb-brochure.example.json`
for the format). Each file lists institutions and their programmes with
UTME subjects, O'level requirements and an optional cut-off. `npm run
seed:export` validates every file and merges it into `supabase/seed.sql`
(same id = source data wins over bundled data).

To crawl the JAMB IBASS brochure (institutions are paginated 20 per page),
run the resume-capable scraper from a machine where the site loads:

```bash
node scripts/scrape-ibass.mjs --limit 20     # one page worth
node scripts/scrape-ibass.mjs                # continue until done
```

It stores rendered pages in `data/raw/ibass/pages/` and its crawl state in
`data/raw/ibass/ledger.json`, so it can be stopped and restarted at any time.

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
