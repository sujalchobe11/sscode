# SS Code Hub

## Site boundaries

- `/` is a native Next.js page at `src/app/page.tsx`. It renders the original homepage experience (hero, engineering sections, services, showcase, plans, FAQ, studio, careers) from modules ported into `src/homepage/`, together with the same Header and Footer used across the rest of the site. On the homepage, the shared header and footer calls to action open the existing project brief and UPI payment panels. The homepage keeps its own imported stylesheet, loaded only on that route; the shared chrome's global styles plus homepage-only utilities live in `src/ui/home-chrome.css`. Those utilities use low-specificity scoping and the footer is wrapped separately from `<main>`, so the original page sections keep their imported layout. Scroll-reveal animations mount only after checking reduced-motion preference on the client. `src/homepage/data.ts` re-exports the studio data from `sscode/src/data.ts`, the same source used by the new pages. The upstream repository, its assets, licences, tests and lockfile remain untouched in `sscode/`; `public/index.html` is no longer used.
- `src/app/(site)/` holds the other page routes, which keep their own layout: the shared `src/ui/header.tsx`, `src/ui/footer.tsx` and a route-group-specific load of `src/app/globals.css` and `src/ui/chrome.css`. `/explore` is the directory entry point. Header/footer project and payment links navigate to `/contact` and `/pay` everywhere except the homepage, where they open its panels.
- `src/app/layout.tsx` only defines the document shell, metadata defaults and local font preloads. `/not-found` is self-contained. `src/app/sitemap.ts` lists the public pages, and `next.config.ts` redirects legacy `.html` routes and maps both Research URLs. The two original Research URLs linked from the Alpha case study returned 404 at review; `/research/architecture` and `/research/projectoverview` are original companion guides using the capabilities described in that case study, not copies of Alpha’s private implementation. `/api/research` is a read-only retrieval example using Drizzle and PostgreSQL over public project notes, FAQs and service copy. It needs no extra tables or model provider.
- The homepage’s published title, description, canonical URL and JSON-LD graph are emitted by its route metadata, matching the imported site’s content.

## Running and checking the site

Install the root dependencies with `npm ci`, configure `DATABASE_URL` for PostgreSQL and use `npm run dev`. To validate a production build, run `npx next typegen`, `npm exec tsc -- --noEmit`, `npm run lint` and `npm run build`.

The browser checks run from the workspace root against a running production preview, default `http://127.0.0.1:3000` (override with `APP_URL`, no trailing slash). They use the upstream Playwright install:

- `npm ci --prefix sscode`, `npx playwright install --with-deps chromium` (once, from `sscode/`) if the browser is not installed.
- `node checks/home.mjs` verifies the natively rendered homepage: metadata and JSON-LD, one shared header/footer, legacy home aliases, and that header, footer and original hero calls to action open the project brief or UPI panel. It also checks cross-page navigation.
- `node checks/home-modules.mjs` runs the homepage’s original studio interactions at desktop, tablet and phone sizes: the monogram, 3D stack explorer, project case study, grade calculator, performance mixer, service offers, plan allocation, UPI panel and pending receipt, FAQ, delivery stages and role application. It is adapted from `sscode/tests/smoke.mjs` to use the integrated route and shared navigation.
- `node checks/pages.mjs --axe 1440 390` (and widths such as `320 768 1024`) renders every route, including `/`, checking accessibility, overflow, image loading, links and the generated sitemap. `--capture` writes review sheets under `.review/`.
- `node checks/interactions.mjs --axe 320 390 1440` exercises the new pages: navigation and keyboard search, brief composer and applications, showcase and FAQ, calculators, payments with expiry and pending receipts. No payment is initiated and no message is sent.

The upstream suites in `sscode/tests/` follow the untouched upstream project and its original header/footer. The host homepage checks above are the ones that apply after the shared chrome integration.

## Handoffs and content

The homepage’s ported intern panel reads `NEXT_PUBLIC_INTERN_PORTAL_URL`; `/intern-login` uses `INTERN_PORTAL_URL` or `VITE_INTERN_PORTAL_URL`. Without a configured destination, intern access stays with the invitation workflow. Staff use `STUDIO_ADMIN_PORTAL_URL` for a replacement admin sign-in, otherwise the official admin page. No passwords are collected on these routes.

Project briefs and applications are local compositions handed off to WhatsApp, email or the studio’s published Google Form. Plan prices and project details come from the upstream studio data. UPI transfers use the imported destination; receipts are pending manual verification, not proof of settlement. The feature PDFs are the original published documents. The published Premium web percentages sum to 100.01% because of displayed rounding; those figures are retained.

The portrait is the studio’s published photo of Swapnil Shinde. The Bibi Ka Maqbara photo is [Sameer g, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bibi-Ka-Maqbara-front.JPG), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/); cropped and toned WebP renditions keep that licence. Other new illustrations are artwork, not documentary photos of premises or people. `src/homepage/` is a port of the studio’s own modules for the homepage; upstream source and type licences remain under `sscode/` and `public/licenses/`.
