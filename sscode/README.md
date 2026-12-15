# SS Code Hub

React, TypeScript, Vite and Tailwind CSS. `npm install` and `npm run dev` start the site. Run `npx tsc --noEmit` and `npm run build` before deployment. Publish the **entire** `dist/` directory at the site root. The single-file plugin inlines JS, CSS and type, while `work/` and `mark/` are separately cacheable images.

## Handoffs

- Set `VITE_INTERN_PORTAL_URL` to the studio's private, HTTPS sign-in endpoint before building. Without it the Intern Login drawer points interns to their onboarding invitation and offers an email access request. No passwords are collected here.
- Project briefs and role applications are composed locally. Visitors review their details and send through WhatsApp or email. Careers also links to the Google Form published by the studio. There is no application database on this site.
- Direct UPI uses the studio VPA in `src/data.ts`. The five-minute session governs the browser checkout, not the bank. Transfer confirmation generates a **pending verification** acknowledgement using an inclusive GST rate of 18%. The studio checks payment evidence on WhatsApp. A client-side acknowledgement is not proof of settlement or a tax invoice.
- Review availability, plan scope, rates, quoted case-study results and the refund text in `src/data.ts` before publishing. Commercial terms from the supplied brief take priority over the older public price list.

## Browser checks

With the build in place, run `npx playwright install --with-deps chromium` once, then `node tests/smoke.mjs`. The script starts a local preview and exercises desktop, tablet and mobile layouts. It does not initiate transfers or send contact information externally.

## Artwork

`src/mark/` generates the studio monogram as four machined sections in WebGL, wired to an interactive 4-layer stack inspector (Web, Mobile, Cloud Edge, AI) with layer isolation and 3D-projected hotspot pins. `public/mark/` contains responsive WebP renders of that geometry for the LCP first frame and interactive Canvas 2D fallback. The work gallery places the studio's own screenshots on a shared laptop photograph with responsive AVIF/WebP `srcset`, inline LQIP blur-up placeholders (`src/lib/imageMeta.ts`), and idle-time `Image.decode()` prefetching (`src/lib/images.ts`) in `public/work/`.
## Deploy to Cloudflare

This is a static Vite site; it does not need a server or a Worker script.

### Workers (static assets)

Connect this repository in **Workers & Pages**, create a Worker from the repository, and use:

- Build command: `npm ci && npm run build`
- Deploy command: `npx wrangler deploy`
- Root directory: repository root

The included `wrangler.jsonc` serves the entire `dist/` directory and provides single-page application fallback. Set `VITE_INTERN_PORTAL_URL` as a build environment variable if needed. To deploy manually, run `npm ci`, `npm run build`, then `npx wrangler deploy` after authenticating with Cloudflare.

### Cloudflare Pages (alternative)

Create a Pages project connected to this repository, select the Vite framework preset, and use `npm run build` as the build command and `dist` as the output directory. Set any `VITE_` variables in the Pages build environment. Pages serves the generated static assets; do not use the Worker deploy command for a Pages project.
