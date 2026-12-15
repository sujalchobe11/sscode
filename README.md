# SS Code Hub

## Site boundaries

- `/` is a native Next.js page at `src/app/page.tsx`. It renders the original homepage experience (hero, engineering sections, services, showcase, plans, FAQ, studio, careers) from modules ported into `src/homepage/`, together with the same Header and Footer used across the rest of the site. On the homepage, the shared header and footer calls to action open the existing project brief and UPI payment panels. The homepage keeps its own imported stylesheet, loaded only on that route; the shared chrome's global styles plus homepage-only utilities live in `src/ui/home-chrome.css`. Those utilities use low-specificity scoping and the footer is wrapped separately from `<main>`, so the original page sections keep their imported layout. Scroll-reveal animations mount only after checking reduced-motion preference on the client. `src/homepage/data.ts` re-exports the studio data from `sscode/src/data.ts`, the same source used by the new pages. The upstream repository, its licences, tests and lockfile remain untouched in `sscode/`.
- `src/app/(site)/` holds the other page routes, which keep their own layout: the shared `src/ui/header.tsx`, `src/ui/footer.tsx` and a route-group-specific load of `src/app/globals.css` and `src/ui/chrome.css`. `/explore` is the directory entry point. Header/footer project and payment links navigate to `/contact` and `/pay` everywhere except the homepage, where they open its panels.
- `src/app/layout.tsx` only defines the document shell, metadata defaults and local font preloads. `/not-found` is self-contained and exports to `out/404.html`. `src/lib/directory.ts` exports the canonical `origin` (`NEXT_PUBLIC_SITE_URL` at build time, otherwise `https://sscode.pages.dev`). `src/app/sitemap.ts` statically generates `out/sitemap.xml` and `src/app/robots.ts` statically generates `out/robots.txt`.
- Legacy route redirects and the two `/Research/*` case-alias rewrites live in `public/_redirects` (copied into `out/_redirects`), while security and caching headers live in `public/_headers`. Static `*.html` aliases (for example `/about.html`) are handled automatically by Cloudflare Pages Pretty URLs.
- `/api/research` and `/api/health` are implemented as **Cloudflare Pages Functions** in `functions/api/` using pure TypeScript (`src/lib/research.ts`) with no database required.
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

`/admin` is the staff console: first-run setup / sign-in, Overview, Payments, Project briefs, Applications and Settings, with its own layout and stylesheet under `src/app/admin/`. Because the site is a static export with no server runtime, the console keeps its records in the browser (`localStorage`, keyed `ssc-console-store`) through `src/lib/admin/store.ts`, which mirrors the console API's validation, messages and activity log. The first visitor creates the first administrator; optional sample data can be loaded and cleared from Settings. The console is excluded from the sitemap and marked `noindex` in metadata and `public/_headers`.

### Direct upload / CLI

```bash
npm ci
npm run build
npx wrangler pages deploy out
```

`wrangler.jsonc` at the repository root sets `pages_build_output_dir` to `./out`. Cloudflare Pages automatically compiles and deploys `functions/api/research.ts` and `functions/api/health.ts` alongside `out/`.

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

The Playwright browser checks live in `checks/` and run against a running preview (default `http://127.0.0.1:3000`, override with `APP_URL`, no trailing slash) using the upstream Playwright install (`npm ci --prefix sscode`, `npx playwright install --with-deps chromium`):

- `node checks/home.mjs` verifies homepage metadata/JSON-LD, shared header/footer, legacy home aliases, panels, and cross-page navigation.
- `node checks/home-modules.mjs` exercises the homepage’s interactive modules at desktop, tablet and phone widths.
- `node checks/pages.mjs --axe 1440 390` checks routes, accessibility, overflow, image loading, links and sitemap.
- `node checks/interactions.mjs --axe 320 390 1440` exercises navigation, search, brief composer, showcase, FAQ, calculators, and UPI checkout.
- `node checks/admin.mjs` runs the studio console end to end (first-run setup, overview, payments, boards, settings, phone layout, sign-out) in a clean browser profile.

## Images and remaining original assets

The supplied page artwork is kept at its original resolution and encoding in `public/art/`; no generated or lossy mobile variants are used, except the Chhatrapati Sambhajinagar hero photo, which is published as WebP at 2400px (`city.webp`) and 1200px (`city-1200.webp`, chosen via `srcset`) so the full-width poster stays sharp on high-density screens. Browsers scale those originals to fit each page. The Showcase screenshots and studio marks are also present under `public/work/` and `public/mark/`.

The original ZIP did not include the local font files or feature PDFs. Add these original files to complete those parts of the site:

- `public/type/` — `geist.woff2`, `geist-ext.woff2`, `instrument-sans.woff2`, `instrument-sans-ext.woff2`, `jetbrains-mono.woff2`, `jetbrains-mono-ext.woff2`
- `public/assets/docs/` — `web Development Percentage.pdf`, `app Development Percentage.pdf`

## Handoffs and content

Project briefs and applications are local compositions handed off to WhatsApp, email or the studio’s published Google Form. Plan prices and project details come from the upstream studio data (`sscode/src/data.ts`). UPI transfers use the imported destination; receipts are pending manual verification, not proof of settlement. The published Premium web percentages sum to 100.01% because of displayed rounding; those figures are retained.

The portrait is the photo supplied for Kaicen Filler. The Bibi Ka Maqbara photo is [Sailko, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Aurangabad,_Bibi_Ka_Maqbara,_mausoleo_per_la_prima_moglie_di_aurangzaeb_Dilras_Banu_Begum,_1660-69_ca.,_corpo_centrale_e_minareti_04.jpg), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/); resized and toned WebP renditions keep that licence. Other new illustrations are artwork, not documentary photos of premises or people. `src/homepage/` is a port of the studio’s own modules for the homepage; upstream source and type licences remain under `sscode/` and `public/licenses/`.
