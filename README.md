# SS Code Hub

## Site boundaries

- `/` is a native Next.js page at `src/app/page.tsx`. It renders the original homepage experience (hero, engineering sections, services, showcase, plans, FAQ, studio, careers) from modules ported into `src/homepage/`, together with the same Header and Footer used across the rest of the site. On the homepage, the shared header and footer calls to action open the existing project brief and UPI payment panels. The homepage keeps its own imported stylesheet, loaded only on that route; the shared chrome's global styles plus homepage-only utilities live in `src/ui/home-chrome.css`. Those utilities use low-specificity scoping and the footer is wrapped separately from `<main>`, so the original page sections keep their imported layout. Scroll-reveal animations mount only after checking reduced-motion preference on the client. `src/homepage/data.ts` re-exports the studio data from `sscode/src/data.ts`, the same source used by the new pages. The upstream repository, its licences, tests and lockfile remain untouched in `sscode/`.
- `src/app/(site)/` holds the other page routes, which keep their own layout: the shared `src/ui/header.tsx`, `src/ui/footer.tsx` and a route-group-specific load of `src/app/globals.css` and `src/ui/chrome.css`. `/explore` is the directory entry point. Header/footer project and payment links navigate to `/contact` and `/pay` everywhere except the homepage, where they open its panels.
- `src/app/layout.tsx` only defines the document shell, metadata defaults and local font preloads. `/not-found` is self-contained and exports to `out/404.html`. `src/lib/directory.ts` exports the canonical `origin` (`NEXT_PUBLIC_SITE_URL` at build time, otherwise `https://sscode.pages.dev`). `src/app/sitemap.ts` statically generates `out/sitemap.xml` and `src/app/robots.ts` statically generates `out/robots.txt`.
- Legacy route redirects and the two `/Research/*` case-alias rewrites live in `public/_redirects` (copied into `out/_redirects`), while security and caching headers live in `public/_headers`. Static `*.html` aliases (for example `/about.html`) are handled automatically by Cloudflare Pages Pretty URLs.
- `/api/research` and `/api/health` are implemented as **Cloudflare Pages Functions** in `functions/api/` using pure TypeScript (`src/lib/research.ts`) with no database required. The studio console API lives in `functions/api/admin/` and uses Supabase (see below).
- The homepage’s published title, description, canonical URL and JSON-LD graph are emitted by its route metadata, matching the imported site’s content.

## Deploy to Cloudflare Pages

The root app is configured as a Next.js static export (`output: 'export'`, `images: { unoptimized: true }`) outputting to `out/`, paired with Cloudflare Pages Functions in `functions/`.

### Git integration (recommended)

Connect this repository in **Cloudflare Dashboard → Workers & Pages → Create → Pages**, and configure:

- **Framework preset**: `Next.js (Static HTML Export)` (or `None`)
- **Root directory**: `/` (repository root)
- **Build command**: `npm run build`
- **Build output directory**: `out`
- **Node version**: `22` (also pinned via `.node-version`)

Optional build environment variables:

- `NEXT_PUBLIC_INTERN_PORTAL_URL` (or `INTERN_PORTAL_URL` / `VITE_INTERN_PORTAL_URL`) — HTTPS sign-in URL for `/intern-login` and the homepage intern drawer.

### Studio console (`/admin`)

`/admin` is the staff console: first-run setup / sign-in, Overview, Payments, Project briefs, Applications and Settings, with its own layout and stylesheet under `src/app/admin/`. Its UI is a static export shell; the data lives in Supabase (Postgres) and is reached through the console API in `functions/api/admin/` (`state`, `auth`, `records`, `team`, `sample`, `export`), Cloudflare Pages Functions that call Supabase through `@supabase/supabase-js` with the service key and PostgREST RPC. Passwords are bcrypt-hashed inside Postgres by `pgcrypto`, so the Worker never spends CPU on hashing (Workers Free has a 10 ms CPU limit per request). Sessions are random 256-bit tokens in an httpOnly `ssc_console` cookie; only their SHA-256 is stored (`admin_sessions`), and they expire after seven days. The first administrator is created on first-run setup (optionally protected by a setup code); optional sample data can be loaded and cleared from Settings. The console is excluded from the sitemap and marked `noindex` in metadata and `public/_headers`; every console API response is `Cache-Control: no-store`.

To enable the console on a Cloudflare Pages project:

1. Run `supabase/migrations/20261215000000_studio_console.sql` in the Supabase SQL editor (or `supabase db push`). It creates the `admins`, `admin_sessions`, `payments`, `inquiries` and `admin_activity` tables and the `console_*` SQL functions that the API calls.
2. Add the runtime values to the Pages project. Because this repo’s `wrangler.jsonc` sets `pages_build_output_dir`, it is the source of truth for the Pages project configuration and the Cloudflare Dashboard only accepts **Secrets** (encrypted variables) there — plain-text variables belong in `wrangler.jsonc`’s `vars`. Both forms are read the same way by the Functions (`env.SUPABASE_URL`, `env.SUPABASE_SERVICE_ROLE_KEY`, optional `env.ADMIN_SETUP_TOKEN`):
   - **Dashboard (quickest):** Workers & Pages → `sscode` → **Settings → Variables and Secrets → Add** → add `SUPABASE_URL` (value `https://<project>.supabase.co`) and `SUPABASE_SERVICE_ROLE_KEY` (the service-role key or a new-style `sb_secret_…` key; keep it server-side), selecting **Encrypt** for each → **Save** → redeploy so the new values are picked up.
   - **Config file + one secret:** put `"vars": { "SUPABASE_URL": "https://<project>.supabase.co" }` at the top level of `wrangler.jsonc` (applies to local dev and production; preview deployments inherit it unless `env.preview.vars` overrides it), and store only `SUPABASE_SERVICE_ROLE_KEY` as an encrypted secret (Dashboard, or `npx wrangler pages secret put SUPABASE_SERVICE_ROLE_KEY --project-name sscode`) → redeploy.
   - Optionally set `ADMIN_SETUP_TOKEN` (encrypted) to require a setup code for the first administrator.
   Values are read by the Functions at runtime, so they take effect on the next deployment (a redeploy is required after changing them).
3. Open `/admin` and create the first administrator. Until both values are visible to the Functions, the console shows a "Connect the console to Supabase" notice and the API answers `configured: false`.

To run the console locally with the Pages preview, either put the values in a `.dev.vars` file at the repo root (git-ignored) or pass them as bindings — the service key works either way:

```bash
# .dev.vars (or .env)
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<key>

npx wrangler pages dev out --port 8788
# or
npx wrangler pages dev out --binding SUPABASE_URL=https://<project>.supabase.co --binding SUPABASE_SERVICE_ROLE_KEY=<key>
```

### Direct upload / CLI

```bash
npm ci
npm run build
npx wrangler pages deploy out
```

`wrangler.jsonc` at the repository root sets `pages_build_output_dir` to `./out`. Cloudflare Pages automatically compiles and deploys `functions/api/` (the public `research` and `health` endpoints plus `functions/api/admin/*`) alongside `out/`.

> **Note:** `sscode/wrangler.jsonc` belongs to the archived standalone Vite app in `sscode/`, not the root Next.js site.

## Search engine indexing

The canonical sitemap and robots file are published at `https://sscode.pages.dev/sitemap.xml` and `https://sscode.pages.dev/robots.txt`. Set `NEXT_PUBLIC_SITE_URL` in the Cloudflare Pages build environment to change the canonical host, and `NEXT_PUBLIC_GSC_VERIFICATION` to emit the Google Search Console meta tag. After a deploy, `INDEXNOW_KEY=<key> node scripts/ping-indexnow.mjs` notifies IndexNow participants using the key published at `public/<key>.txt`. See [docs/SEARCH-ENGINE-INDEXING.md](docs/SEARCH-ENGINE-INDEXING.md) for step-by-step Google Search Console, Bing Webmaster Tools, Yandex Webmaster, Brave Search and DuckDuckGo discovery guidance, plus the intentional noindex route list.

## Running and checking locally

Install root dependencies with `npm ci` and run `npm run dev`. To validate a production export:

```bash
npx next typegen
npm run typecheck
npm run lint
npm run build
```

You can preview the exact Cloudflare Pages build (including `_redirects`, `_headers`, and `functions/`) locally with:

```bash
npx wrangler pages dev out
```

To exercise `/admin` locally, add bindings for the Supabase project as shown in the Studio console section.

The Playwright browser checks live in `checks/` and run against a running preview (default `http://127.0.0.1:3000`, override with `APP_URL`, no trailing slash) using the upstream Playwright install (`npm ci --prefix sscode`, `npx playwright install --with-deps chromium`):

- `node checks/home.mjs` verifies homepage metadata/JSON-LD, shared header/footer, legacy home aliases, panels, and cross-page navigation.
- `node checks/home-modules.mjs` exercises the homepage’s interactive modules at desktop, tablet and phone widths.
- `node checks/pages.mjs --axe 1440 390` checks routes, accessibility, overflow, image loading, links and sitemap.
- `node checks/interactions.mjs --axe 320 390 1440` exercises navigation, search, brief composer, showcase, FAQ, calculators, and UPI checkout.
- `node checks/admin.mjs` runs the studio console end to end against the console API (setup or sign-in, overview, payments, boards, settings, phone layout, sign-out) and asserts the changes are persisted in Postgres. It needs `DATABASE_URL` (the Supabase Postgres connection string) for test setup and cleanup, plus a preview served with `wrangler pages dev out` and `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` bound, e.g. `APP_URL=http://127.0.0.1:8788 DATABASE_URL=postgresql://… node checks/admin.mjs`. It creates a temporary administrator and sample data, and removes everything it created.

## Images and remaining original assets

The supplied page artwork is kept at its original resolution and encoding in `public/art/`; no generated or lossy mobile variants are used, except the Chhatrapati Sambhajinagar hero photo, which is published as WebP at 2400px (`city.webp`) and 1200px (`city-1200.webp`, chosen via `srcset`) so the full-width poster stays sharp on high-density screens. Browsers scale those originals to fit each page. The Showcase screenshots and studio marks are also present under `public/work/` and `public/mark/`.

The original ZIP did not include the local font files or feature PDFs. Add these original files to complete those parts of the site:

- `public/type/` — `geist.woff2`, `geist-ext.woff2`, `instrument-sans.woff2`, `instrument-sans-ext.woff2`, `jetbrains-mono.woff2`, `jetbrains-mono-ext.woff2`
- `public/assets/docs/` — `web Development Percentage.pdf`, `app Development Percentage.pdf`

## Handoffs and content

Project briefs and applications are local compositions handed off to WhatsApp, email or the studio’s published Google Form. Plan prices and project details come from the upstream studio data (`sscode/src/data.ts`). UPI transfers use the imported destination; receipts are pending manual verification, not proof of settlement. The published Premium web percentages sum to 100.01% because of displayed rounding; those figures are retained.

The portrait is the photo supplied for Kaicen Filler. The Bibi Ka Maqbara photo is [Sailko, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Aurangabad,_Bibi_Ka_Maqbara,_mausoleo_per_la_prima_moglie_di_aurangzaeb_Dilras_Banu_Begum,_1660-69_ca.,_corpo_centrale_e_minareti_04.jpg), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/); resized and toned WebP renditions keep that licence. Other new illustrations are artwork, not documentary photos of premises or people. `src/homepage/` is a port of the studio’s own modules for the homepage; upstream source and type licences remain under `sscode/` and `public/licenses/`.
