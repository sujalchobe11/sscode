// Homepage checks. The shared chrome must be the only visible header/footer and
// its calls to action must open the homepage project brief and payment panels.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../sscode/package.json', import.meta.url));
const { chromium } = require('playwright');
const base = process.env.APP_URL || 'http://127.0.0.1:3000';
const site = (process.env.NEXT_PUBLIC_SITE_URL || 'https://sscode.pages.dev').replace(/\/+$/, '');

const response = await fetch(base + '/');
assert.equal(response.status, 200);
const html = await response.text();
assert.match(
  html,
  /<title>SS Code Hub \| Custom Web, Flutter &amp; AI Engineering Studio — Chhatrapati Sambhajinagar<\/title>/,
);
// Next.js normalises the root URL, so the canonical may be emitted with or without the trailing slash.
const root = new RegExp(`${site.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/?`);
const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
assert.ok(canonical && root.test(canonical) && canonical.replace(/\/$/, '') === site, 'Homepage canonical should use the canonical site origin');
const ogUrl = html.match(/property="og:url" content="([^"]+)"/)?.[1];
assert.ok(ogUrl && ogUrl.replace(/\/$/, '') === site, 'Homepage og:url should use the canonical site origin');
assert.doesNotMatch(html, /https:\/\/sscodehub\.in/, 'Homepage must not point at the legacy sscodehub.in host');
assert.match(html, /application\/ld\+json/);
for (const type of [
  'Organization',
  'ProfessionalService',
  'WebSite',
  'WebPage',
  'FAQPage',
  'ItemList',
  'Person',
])
  assert.ok(html.includes('"' + type + '"'), 'Structured data is missing ' + type);
for (const alias of ['index.html', 'index']) {
  const res = await fetch(`${base}/${alias}`, { redirect: 'follow' });
  assert.equal(res.status, 200, `Home alias ${alias}`);
  assert.equal(new URL(res.url).pathname, '/');
}

const browser = await chromium.launch();
try {
  for (const width of [1440, 390]) {
    const mobile = width < 600;
    const context = await browser.newContext({
      viewport: { width, height: mobile ? 844 : 900 },
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('header.site-head').count(), 1);
    assert.equal(await page.locator('footer.site-footer').count(), 1);
    assert.equal(await page.locator('header.command, .footer-sign').count(), 0);
    assert.equal(await page.locator('h1').count(), 1);
    const panel = page.locator('[role="dialog"]');
    const openPay = async () => {
      if (mobile) {
        await page.locator('.mast-menu').click();
        await page.locator('dialog[open]').getByRole('button', { name: 'Pay advance', exact: true }).click();
      } else
        await page.locator('.mast-cta').getByRole('button', { name: 'Pay advance', exact: true }).click();
      await panel.locator('.pay-title h2').waitFor({ state: 'visible' });
      assert.match(await panel.locator('.pay-title h2').innerText(), /pay by upi/i);
      await page.keyboard.press('Escape');
      await panel.waitFor({ state: 'hidden' });
    };
    const openBrief = async (trigger) => {
      await trigger();
      await panel.locator('.sheet-head .mono').first().waitFor({ state: 'visible' });
      assert.match(await panel.locator('.sheet-head .mono').first().innerText(), /new project/i);
      await page.keyboard.press('Escape');
      await panel.waitFor({ state: 'hidden' });
    };
    await openPay();
    await openBrief(async () => {
      if (mobile) {
        await page.locator('.mast-menu').click();
        await page
          .locator('dialog[open]')
          .getByRole('button', { name: 'Start a project', exact: true })
          .click();
      } else
        await page.locator('.mast-cta').getByRole('button', { name: 'Start a project', exact: true }).click();
    });
    await openBrief(async () => {
      await page.locator('footer .foot-launch').scrollIntoViewIfNeeded();
      await page.locator('footer .foot-launch').click();
    });
    // Original homepage content still opens its own project sheet.
    await openBrief(async () => {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.locator('main .action').first().click();
    });
    // A shared footer link leads to the new native page, still in the new chrome.
    await page.locator('footer .foot-nav a[href="/services"]').scrollIntoViewIfNeeded();
    await Promise.all([
      page.waitForURL('**/services'),
      page.locator('footer .foot-nav a[href="/services"]').click(),
    ]);
    assert.equal(await page.locator('header.site-head').count(), 1);
    assert.equal(await page.locator('footer.site-footer').count(), 1);
    assert.deepEqual(errors, []);
    await context.close();
    console.log(`${width}px: homepage shared chrome and panel connections passed`);
  }
} finally {
  await browser.close();
}
