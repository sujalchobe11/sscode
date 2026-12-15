// Adapted from the imported studio smoke suite for the natively rendered homepage.
// Does not initiate a payment or send any message. Upstream source and tests stay unchanged.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../sscode/package.json', import.meta.url));
const { chromium } = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;
const base = process.env.APP_URL || 'http://127.0.0.1:3000';

// Tests run against the static build and never send a payment or a message.
async function exercise(browser, url, width, height) {
  const mobile = width <= 480;
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: mobile ? 'reduce' : 'no-preference',
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.setDefaultTimeout(10000);
  await page.addInitScript(() => {
    const now = Date.now;
    window.clockOffset = 0;
    Date.now = () => now() + window.clockOffset;
  });
  await page.goto(url, { waitUntil: 'networkidle' });
  const dialog = page.getByRole('dialog');
  const close = async () => {
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
  };
  const click = (selector) => page.locator(selector).click();
  const check = async (selector, pattern) => assert.match(await page.locator(selector).innerText(), pattern);
  const audit = async () => {
    await page.evaluate(() =>
      Promise.race([
        Promise.all(
          document
            .getAnimations()
            .filter((a) => a.effect?.getTiming().iterations === 1)
            .map((a) => a.finished.catch(() => {})),
        ),
        new Promise((r) => setTimeout(r, 1200)),
      ]),
    );
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    assert.deepEqual(
      violations.map((issue) => [issue.id, issue.nodes.map((node) => node.target)]),
      [],
    );
  };
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  await audit();
  const mark = page.getByRole('slider', { name: /monogram/ });
  await mark.press('ArrowRight');
  await page.waitForFunction(
    () => document.querySelector('.model [role=slider]').getAttribute('aria-valuenow') === '15',
  );
  // 3D stack explorer: explode, select layer, open proof drawer, jump to service, reset.
  await click('.model-controls button:first-of-type');
  assert.equal(await page.locator('.assembly').getAttribute('data-expanded'), 'true');
  await click('.stack-tab:nth-child(4)');
  assert.equal(await page.locator('.assembly').getAttribute('data-focused'), 'true');
  await page.locator('.stack-readout').getByText('AI & LLM Systems').waitFor();
  await click('.stack-actions .stack-link:first-child');
  await check('.study .sheet-title', /Alpha AI/);
  await close();
  await click('.stack-tab:nth-child(2)');
  await page.locator('.stack-readout').getByText('Flutter Mobile Apps').waitFor();
  await click('.stack-actions .stack-link-muted');
  await page.waitForFunction(
    () => document.querySelector('#service-1')?.getAttribute('aria-selected') === 'true',
  );
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await click('.reset-angle');
  assert.equal(await page.locator('.assembly').getAttribute('data-expanded'), 'false');
  assert.equal(await page.locator('.assembly').getAttribute('data-focused'), 'false');

  // Verify responsive hero poster sizing (not downloading the oversized 1240w image on 1x screens).
  const heroSrc = await page.locator('.model img').evaluate((el) => el.currentSrc);
  if (width <= 480) assert.match(heroSrc, /assembly-640\.webp$/);
  else assert.match(heroSrc, /assembly-(640|960)\.webp$/);

  // Shared site navigation now links to the dedicated Showcase Lab. Exercise the
  // original homepage section directly, still within the page it belongs to.
  await page.evaluate(() => document.querySelector('#showcase').scrollIntoView({ behavior: 'instant' }));
  await page.waitForFunction(() => {
    const top = document.querySelector('#showcase').getBoundingClientRect().top;
    return top >= 0 && top < 150;
  });
  await click('.project-list li:nth-child(2) button');
  await dialog.locator('#grade-input').fill('8');
  await check('.calculator output', /72.50%/);
  await click('.calc-head button:last-child');
  await page.locator('.grade-range').fill('9.88');
  await check('.calculator output', /91.30%/);
  await audit();
  await close();

  await page.locator('.mix-control input').fill('0');
  await check('.load-time', /4\.80/);
  await page.locator('.mix-control input').fill('100');
  await check('.load-time', /0\.80/);
  await click('#service-1');
  await check('#offer-1', /PhonePe/);
  await page.locator('#service-1').press('ArrowDown');
  await check('#offer-2', /Claude/);

  for (const track of [1, 2]) {
    await click(`#plans [role=tab]:nth-child(${track})`);
    for (const tier of [1, 3, 2]) {
      await click(`.tiers button:nth-child(${tier})`);
      const weights = await page.locator('.allocation li button span:last-child').allTextContents();
      assert.equal(weights.length, 5);
      assert.equal(Math.round(weights.reduce((sum, n) => sum + Number.parseFloat(n), 0) * 100), 10000);
    }
  }
  await click('#tier-details .action');
  await check('.pay-sum', /24,999/);
  await click('.checkout [role=tab]:last-child');
  await dialog.locator('.amount-options input').fill('3500');
  await check('.pay-sum', /3,500/);
  const href = await dialog.locator('.pay-apps a:last-child').getAttribute('href');
  const payload = new URL(href);
  assert.equal(payload.searchParams.get('pa'), '7507156183@axl');
  assert.equal(payload.searchParams.get('am'), '3500.00');
  await dialog.locator('.qr svg').waitFor();
  await click('.policy button');
  await check('.policy', /50% refund/);
  await audit();
  await page.evaluate(() => (window.clockOffset = 301000));
  await dialog.locator('.pay-empty').waitFor();
  assert.equal(await dialog.locator('.primary-submit').isEnabled(), false);
  await click('.pay-empty button');
  await click('.checkout .primary-submit');
  await check('#mobile-error', /10-digit/);
  await dialog.locator('#utr').fill('123456789012');
  await dialog.locator('#mobile-number').fill('9876543210');
  await click('.checkout .primary-submit');
  await check('#receipt-sheet', /Pending verification/);
  await check('#receipt-sheet', /GST/);
  await check('#receipt-sheet', /3,500.00/);
  const [receipt] = await Promise.all([
    page.waitForEvent('download'),
    page.getByText('Download PDF').click(),
  ]);
  assert.match(receipt.suggestedFilename(), /^SSC-.*\.pdf$/);
  await close();
  await page.evaluate(() => (window.clockOffset = 0));

  // Verify FAQ accordion collapses non-active answers while staying crawlable in the DOM.
  const faqHeights = await page
    .locator('.faq-panel-inner')
    .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
  assert.ok(faqHeights[0] > 0 && faqHeights.slice(1).every((h) => h === 0), JSON.stringify(faqHeights));

  await click('.steps button:last-child');
  await check('#delivery-step', /Firebase/);
  await click('#careers [role=tab]:last-child');
  await click('.role:last-child .role-trigger');
  await click('.role:last-child .role-spec button');
  assert.equal(await dialog.locator('select').inputValue(), 'Content Creator');
  await dialog.locator('[autocomplete=name]').fill('Studio QA');
  await dialog.locator('[type=email]').fill('test@example.com');
  await dialog.locator('textarea').fill('Test application');
  await click('.form-layout ~ .primary-submit');
  await check('.handoff pre', /Content Creator/);
  assert.match(
    decodeURIComponent(await dialog.locator('.sheet-actions a[href^="mailto:"]').getAttribute('href')),
    /Test application/,
  );
  await close();
  assert.deepEqual(errors, []);
  await context.close();
  console.log(`${width}x${height}: studio interaction checks passed`);
}

const browser = await chromium.launch();
try {
  for (const [width, height] of [
    [1440, 900],
    [768, 1024],
    [375, 812],
  ]) {
    await exercise(browser, base + '/', width, height);
  }
} finally {
  await browser.close();
}
