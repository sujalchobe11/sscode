// Notify IndexNow participants (Bing, Yandex, Seznam and others) after a production deploy.
// Generate a real key first, e.g. `openssl rand -hex 16`, publish it at
// `public/<INDEXNOW_KEY>.txt` containing only the key, then run:
//   INDEXNOW_KEY=<key> node scripts/ping-indexnow.mjs
const SITE = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://sscode.pages.dev';
const HOST = new URL(SITE).host;
const KEY = process.env.INDEXNOW_KEY;

if (!KEY) {
  console.error('Set INDEXNOW_KEY (and publish public/<INDEXNOW_KEY>.txt) before running.');
  process.exit(1);
}

const paths = [
  '/',
  '/web-development-chhatrapati-sambhajinagar',
  '/web-development',
  '/mobile-app-development',
  '/ai-development',
  '/services',
  '/showcase',
  '/plans',
  '/about',
  '/ecommerce-development',
  '/custom-software-development',
  '/business-automation',
  '/explore',
  '/studio',
  '/contact',
  '/projects/alpha-ai',
  '/projects/dbatu-sgpa-calculator',
  '/research/architecture',
  '/research/projectoverview',
];

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: `${SITE}/${KEY}.txt`,
    urlList: paths.map((path) => `${SITE}${path === '/' ? '/' : path}`),
  }),
});

console.log('IndexNow status:', res.status, await res.text());
