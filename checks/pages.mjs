// Run against the production preview after `npm ci --prefix sscode` and Playwright Chromium installation.
import { createRequire } from 'node:module';
import fs from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import assert from 'node:assert/strict';
const require = createRequire(new URL('../sscode/package.json', import.meta.url));
const { chromium } = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;
const base = process.env.APP_URL || 'http://127.0.0.1:3000';
const site = (process.env.NEXT_PUBLIC_SITE_URL || 'https://sscode.pages.dev').replace(/\/+$/, '');
const flags = process.argv.slice(2);
const capture = flags.includes('--capture');
const audit = flags.includes('--axe');
const out = '.review';
if (capture) await fs.mkdir(out, { recursive: true });
const routes = [
  ...new Set(
    (await fs.readdir('src/app', { recursive: true }))
      .filter((f) => /(^|\/)page\.tsx$/.test(f))
      .map(
        (f) =>
          '/' +
          f
            .replace(/(^|\/)page\.tsx$/, '')
            .replace(/\([^)]+\)\//g, '')
            .replace(/\/$/, ''),
      ),
  ),
]
  // Console sub-pages need a session; the signed-out gate is checked at /admin.
  .filter((route) => !route.startsWith('/admin/'))
  .sort();
const subset = flags.filter((s) => s.startsWith('/'));
const pages = subset.length ? subset : routes;
const sizes = flags.filter((s) => /^\d+$/.test(s)).map(Number);
const checkSizes = sizes.length ? sizes : [1440, 390];
const failures = new Set();
const internal = new Set();
const targets = new Map();
const audits = {};
const id = (route) => route.slice(1).replaceAll('/', '--');
function fail(str) {
  failures.add(str);
}
const browser = await chromium.launch();
try {
  for (const width of checkSizes) {
    const small = width <= 575;
    const height = small ? 844 : width <= 900 ? 1024 : 900;
    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
      isMobile: small,
      hasTouch: small,
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', (e) => fail(page.url().slice(base.length) + ': ' + e.message.slice(0, 260)));
    page.on('console', (m) => {
      if (m.type() === 'error') fail(page.url().slice(base.length) + ' console ' + m.text().slice(0, 180));
    });
    page.on('response', (res) => {
      if (res.status() >= 400) fail(`${res.status()}: ${res.url().slice(base.length)}`);
    });
    for (const route of pages) {
      const res = await page.goto(base + route, { waitUntil: 'load' });
      if (res.status() !== 200) {
        fail(`${res.status()}: ${route}`);
        continue;
      }
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images].map(async (i) => {
            i.loading = 'eager';
            await i.decode().catch(() => {});
          }),
        );
      });
      await page.waitForTimeout(110);
      const result = await page.evaluate(() => {
        const links = [...document.querySelectorAll('a[href]')]
          .filter((a) => a.origin === location.origin)
          .map((a) => a.pathname + a.search + a.hash);
        const boundary = document.documentElement.clientWidth;
        if (
          [...document.querySelectorAll('picture source')].some(
            (source) => source.offsetWidth || source.offsetHeight,
          )
        ) {
          throw new Error(`Nonvisual image source is taking up layout space at ${location.pathname}`);
        }
        const spills = [...document.querySelectorAll('main *, .mast *, footer *')]
          .filter((el) => {
            if (!el.clientWidth || el.tagName === 'svg' || el.closest('svg')) return false;
            const b = el.getBoundingClientRect();
            return (
              (b.left < -2 || b.right > boundary + 2) &&
              getComputedStyle(el).position !== 'absolute' &&
              !el.closest('[aria-hidden=true]')
            );
          })
          .slice(0, 5)
          .map(
            (el) =>
              `${el.tagName}.${el.className}: ${Math.round(el.getBoundingClientRect().left)}+${el.clientWidth}`,
          );
        return {
          title: document.title,
          scroll: document.documentElement.scrollWidth,
          h1: document.querySelectorAll('h1').length,
          links,
          ids: [...document.querySelectorAll('[id]')].map((n) => n.id),
          spills,
          broken: [...document.images].filter((img) => !img.naturalWidth).map((img) => img.src),
          height: document.body.scrollHeight,
          canonical: document.querySelector('link[rel=canonical]')?.href,
        };
      });
      if (
        result.h1 !== 1 ||
        result.broken.length ||
        result.scroll > width ||
        result.spills.length ||
        !result.canonical
      )
        fail(
          `${width} ${route}: scrollWidth ${result.scroll}, h1 ${result.h1}, images ${result.broken}, spill ${result.spills}, canonical ${result.canonical}`,
        );
      if (result.ids.length !== new Set(result.ids).size) fail('Duplicate IDs ' + route);
      targets.set(route, result.ids);
      result.links.forEach((l) => internal.add(l));
      if (capture) {
        await page.screenshot({
          path: join(out, `${width}-${id(route)}.jpg`),
          type: 'jpeg',
          quality: 88,
          fullPage: true,
          animations: 'disabled',
        });
      }
      if (audit) {
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        for (const issue of violations) {
          for (const n of issue.nodes) {
            const key = issue.id + ' ' + n.target.join(' ') + ' ' + n.failureSummary?.slice(-160);
            (audits[key] ??= new Set()).add(`${width} ${route}`);
          }
        }
      }
    }
    if (capture) {
      await page.goto(base + '/about', { waitUntil: 'load' });
      await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
      await page.waitForSelector('.screen canvas[data-ready=true]');
      await page.locator('footer').screenshot({ path: join(out, `foot-${width}.jpg`), quality: 91 });
    }
    console.log(`${pages.length} routes rendered at ${width}×${height}`);
    await context.close();
  }
} finally {
  await browser.close();
}
if (!subset.length) {
  for (const href of internal) {
    const u = new URL(href, base);
    const path = u.pathname;
    if (path === '/' || path.startsWith('/assets/')) continue;
    if (!routes.includes(path)) {
      fail(`Unknown destination ${href}`);
      continue;
    }
    if (path !== '/showcase' && u.hash && !targets.get(path)?.includes(u.hash.slice(1)))
      fail('Missing anchor: ' + href);
  }
  for (const p of routes) {
    if (![...internal].some((l) => l === p)) fail(`Not linked: ${p}`);
  }
  const sitemap = await (await fetch(base + '/sitemap.xml')).text();
  for (const p of routes.filter((r) => !['/pay', '/intern-login', '/admin'].includes(r))) {
    if (!sitemap.includes(site + p + '</loc>')) fail(`Missing sitemap: ${p}`);
  }
  const robots = await (await fetch(base + '/robots.txt')).text();
  if (!robots.includes(`Sitemap: ${site}/sitemap.xml`)) fail('robots.txt sitemap host');
  if (/^Disallow:\s*\/(admin|pay|intern-login)\b/m.test(robots)) fail('robots.txt blocks noindex routes');
  if (/^Host:/m.test(robots)) fail('robots.txt has non-standard Host line');
  console.log(internal.size, 'internal URLs checked.');
}
if (capture) {
  for (const width of checkSizes) {
    const mobile = width <= 575;
    const cols = mobile ? 5 : 3;
    const n = cols * (mobile ? 2 : 3);
    let thumbW = mobile ? 278 : 540;
    const thumbH = Math.round(((mobile ? 844 : width <= 900 ? 1024 : 900) * thumbW) / width);
    for (let from = 0; from < pages.length; from += n) {
      const cells = pages.slice(from, from + n);
      const pieces = await Promise.all(
        cells.map(async (path, i) => ({
          input: await sharp(join(out, `${width}-${id(path)}.jpg`))
            .resize(thumbW, thumbH, { position: 'top', fit: 'cover' })
            .jpeg({ quality: 92 })
            .toBuffer(),
          left: (i % cols) * (thumbW + 6),
          top: Math.floor(i / cols) * (thumbH + 6),
        })),
      );
      await sharp({
        create: {
          width: cols * (thumbW + 6),
          height: Math.ceil(cells.length / cols) * (thumbH + 6),
          channels: 3,
          background: '#858585',
        },
      })
        .composite(pieces)
        .jpeg({ quality: 91 })
        .toFile(join(out, `sheet-${width}-${from / n}.jpg`));
    }
  }
}
console.log(pages.join(', '));
for (const [key, values] of Object.entries(audits))
  console.log('Accessibility:', key, [...values].slice(0, 5).join(', '), `[${values.size}]`);
for (const message of failures) console.log('Page:', message);
assert.equal(failures.size + Object.keys(audits).length, 0, 'Resolve browser findings');
