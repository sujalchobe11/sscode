// No transfer, application or message leaves this browser. Tests inspect handoff URLs only.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const require = createRequire(new URL('../sscode/package.json', import.meta.url));
const { chromium } = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;
const base = process.env.APP_URL || 'http://127.0.0.1:3000';
const capture = process.argv.includes('--capture');
const audit = process.argv.includes('--axe');
if (capture) await mkdir('.review', { recursive: true });
const browser = await chromium.launch();
const issues = new Set();
const hash = (buf) => createHash('sha256').update(buf).digest('hex');
assert.equal((await fetch(base + '/')).status, 200);
for (const alias of [
  'index',
  'about',
  'careers',
  'admin',
  'projects/obsi-ai',
  'privacy',
  'terms',
  'guide',
  'app-breakdown',
  'web-breakdown',
  'Research/architecture',
  'Research/projectoverview',
])
  assert.equal((await fetch(`${base}/${alias}.html`)).status, 200);
for (const track of ['web', 'app']) {
  const pdf = await fetch(`${base}/assets/docs/${track}%20Development%20Percentage.pdf`);
  assert.equal(pdf.status, 200);
  assert.equal(
    Buffer.from(await pdf.arrayBuffer())
      .subarray(0, 4)
      .toString(),
    '%PDF',
  );
}
for (const q of ['', 'q=word&limit=99', 'q=' + 'x'.repeat(161)])
  assert.equal((await fetch(`${base}/api/research?${q}`)).status, 400);
async function run(width) {
  const mobile = width <= 500;
  const context = await browser.newContext({
    viewport: { width, height: mobile ? 844 : 900 },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror', (e) => issues.add([page.url(), e.message].join(': ')));
  page.on('console', (e) => {
    if (e.type() === 'error') issues.add(`${page.url()}: ${e.text().slice(0, 200)}`);
  });
  await page.addInitScript(() => {
    window.offset = 0;
    const real = Date.now;
    Date.now = () => real() + window.offset;
  });
  const at = (path) => page.goto(base + path, { waitUntil: 'load' }).then(() => page.waitForTimeout(170));
  const el = (s) => page.locator(s);
  const click = (s) => el(s).click();
  const button = (name, region = 'main') => el(region).getByRole('button', { name, exact: true });
  const press = (name, region) => button(name, region).click();
  const check = async (selector, re) =>
    assert.match(await el(selector).innerText(), re, `${width} ${page.url()} ${selector}`);
  const shot = async (name, selector) => {
    if (capture)
      await (selector ? el(selector) : page).screenshot({
        path: `.review/live-${width}-${name}.jpg`,
        quality: 90,
        animations: 'disabled',
      });
    const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
    if (scroll > width) issues.add(`${width}px overflow to ${scroll} for ${name}`);
    if (audit) {
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      for (const v of result.violations)
        issues.add(
          `${width} ${name} ${v.id}: ${v.nodes.map((n) => n.target).join('; ')} ${v.nodes[0].failureSummary}`,
        );
    }
  };
  const download = async (fn) => {
    const [file] = await Promise.all([page.waitForEvent('download'), fn()]);
    const text = (await readFile(await file.path())).toString();
    return { name: file.suggestedFilename(), text };
  };
  await at('/explore');
  if (mobile) {
    await press('Open menu', 'header');
    await el('dialog[open] summary').filter({ hasText: 'Services' }).click();
    await shot('menu');
    await press('Find a page', 'dialog[open]');
  } else {
    await press('Studio', 'header');
    await shot('menu');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Control+k');
  }
  await el('.find-input input').fill('Flutter');
  assert.ok((await el('.find-results a').count()) >= 2);
  await shot('find');
  await page.keyboard.press('Escape');
  await el('dialog[open]').waitFor({ state: 'hidden' });
  await el('.index-search input').fill('zzzz');
  await check('.index-search [role=status]', /^0 pages$/i);
  await press('Clear page filter');
  await check('.index-search [role=status]', /^29 pages$/i);
  await click('.drawer-links a:nth-child(3)');
  await page.waitForURL('**/explore#studio');
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await page.waitForSelector('canvas[data-ready=true]');
  const images = [];
  for (const option of ['Clock', 'Signal', 'Wordmark']) {
    await press(option, 'footer');
    await page.waitForTimeout(200);
    images.push(hash(await el('.matrix canvas').screenshot()));
    if (option === 'Clock') await shot('clock');
  }
  assert.equal(new Set(images).size, 3);
  await press('Copy email address', 'footer');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'support@sscodehub.in');
  await click('.up-link');
  await page.waitForFunction(() => window.scrollY === 0);
  console.log(width, 'navigation, search, copy, display and anchors passed');
  await at('/contact?service=Web%20development');
  assert.equal(await el('[name=topic]').inputValue(), 'Web development');
  await el('input[name=name]').fill('Studio QA');
  await el('input[type=email]').fill('qa@example.com');
  await el('textarea').fill('Test project & requirements');
  await press('Review brief');
  await check('.compose-check pre', /Test project & requirements/);
  assert.match(
    decodeURIComponent(await el('.compose-check a[href^=mailto]').getAttribute('href')),
    /qa@example.com/,
  );
  await press('Edit');
  assert.equal(await el('textarea').inputValue(), 'Test project & requirements');
  await at('/careers');
  await press('Design & content');
  assert.equal(await el('.vacancies details').count(), 2);
  await click('.vacancies details:last-of-type summary');
  await press('Apply for this role');
  assert.equal(await el('dialog[open] select').inputValue(), 'Content Creator');
  await shot('application');
  await el('dialog[open] [name=name]').fill('QA');
  await el('dialog[open] input[type=email]').fill('qa@example.com');
  await el('dialog[open] textarea').fill('Test role');
  await press('Review application', 'dialog[open]');
  await check('.compose-check pre', /Application: Content Creator/);
  await page.keyboard.press('Escape');
  await at('/showcase');
  assert.equal(await el('main li button').count(), 13);
  await press('AI');
  assert.equal(await el('main li button').count(), 4);
  await press('List');
  await click('.portfolio-list li:nth-child(2) button');
  await check('#project-name', /Alpha AI/);
  await shot('project');
  await press('Next project', 'dialog[open]');
  assert.match(page.url(), /#bytearena/);
  await page.keyboard.press('Escape');
  await el('.project-view').waitFor({ state: 'hidden' });
  await at('/showcase#hotel');
  await check('#project-name', /Hotel Pro/);
  await check('.project-controls .mono', /05 \/ 13/);
  await press('Close project', 'dialog[open]');
  assert.equal(new URL(page.url()).hash, '');
  await at('/faq#cancel');
  await check('#cancel-answer', /50%/);
  await el('.ask-search input').fill('technology');
  await press('Clear search');
  await click('#location button');
  await check('#location-answer', /India/);
  await at('/studio');
  await press('Previous stage');
  await check('.process-page', /Firebase/);
  await press('Next stage');
  await check('.process-page', /Discovery/);
  console.log(width, 'project brief, applications, gallery, FAQ and studio guide passed');
  await at('/web-development');
  await press('Inspect logic');
  await check('.browser-object figcaption', /Logic/i);
  await el('#megabytes').fill('1');
  await el('#megabits').fill('8');
  await check('.duration output', /1\.00/);
  await at('/mobile-app-development');
  await press('App Store');
  await check('.store-run .rules', /TestFlight/);
  await at('/ecommerce-development');
  await press('1 kg');
  await press('Add to cart');
  await press('Add one');
  await check('.order-receipt strong', /2,900/);
  await press('Preview checkout');
  await press('Card');
  await press('Preview order tracking');
  await check('.order-select', /Card verification/);
  await press('Start again');
  await at('/custom-software-development');
  await click('.booking-row:not(.column-label) button >> nth=0');
  await press('Manager');
  await check('.desk-totals', /2 of 4/);
  const csv = await download(() => click('.booking-app a[download]'));
  assert.match(csv.text, /HD-024,Terrace suite,204,2 nights,4800,Yes/);
  await press('Guest');
  await check('.desk-totals', /ready/);
  await press('Reset');
  await at('/business-automation');
  await press('Run example');
  await button('Run again').waitFor();
  assert.equal(await el('.node.fired').count(), 4);
  await el('#items').fill('40');
  await el('#minutes').fill('6');
  await check('.hours output', /20 hrs/);
  await at('/projects/alpha-ai');
  await press('Image');
  await check('.alpha-modes blockquote', /diagram/);
  await at('/research/architecture');
  await press('Next request stage');
  await check('.stage-explain h2', /shared representation/);
  await at('/research/projectoverview#playground');
  await press('Run query');
  await el('.passage').first().waitFor();
  await check('.passage >> nth=0', /DBATU/);
  await press('View JSON');
  await check('.retriever pre', /dbatu-2/);
  await shot('manual');
  console.log(width, 'service examples, export, research and live retrieval passed');
  await at('/projects/dbatu-sgpa-calculator');
  await check('.grade-value output', /8\.07/);
  await el('[aria-label="Subject 5 credits"]').selectOption('0');
  assert.equal(await el('[aria-label="Subject 5 grade"]').isDisabled(), true);
  await check('.grade-value output', /8\.23/);
  await press('Load example');
  await press('Save to CGPA');
  await check('.grade-screen', /8\.07/);
  assert.equal(await el('[aria-label="Semester 1 points"]').inputValue(), '121');
  await el('[aria-label="Through year"]').selectOption('2');
  for (const [i, points, credits] of [
    [1, 164, 20],
    [2, 132, 20],
    [3, 180, 22],
    [4, 184, 22],
  ]) {
    await el(`[aria-label="Semester ${i} credits"]`).fill(String(credits));
    await el(`[aria-label="Semester ${i} points"]`).fill(String(points));
  }
  await check('.grade-value output', /7\.86/);
  await press('DSY');
  await check('.grade-value output', /8\.27/);
  await shot('dsy');
  await press('Regular');
  await el('[aria-label="Semester 2 points"]').fill('160');
  await check('.grade-value output', /8\.19/);
  await press('Clear years');
  await press('Back to SGPA');
  await press('Clear subjects');
  await check('.grade-help', /Choose a grade/);
  await at('/plans');
  await press('App development');
  await check('.scope-compare', /Screens/);
  await click('.plans-switch a');
  await page.waitForURL('**/app-breakdown');
  await page.waitForTimeout(180);
  await press('Premium');
  assert.equal(await el('.alloc-table button').count(), 9);
  await click('.alloc-table button:first-of-type');
  await check('.alloc-graphic strong', /24%/);
  await shot('alloc');
  await at('/web-breakdown');
  await click('.ledger-select button:last-child');
  await check('.ledger-chart', /100\.01/);
  assert.match((await download(() => click('a[download]'))).text, /^%PDF/);
  await at('/refund-policy');
  await el('.refund-check input').first().fill('3200');
  const localDate = (days) =>
    new Date(Date.now() + 5.5 * 3600000 - days * 86400000).toISOString().slice(0, 16);
  await el('input[type=datetime-local]').fill(localDate(0.5));
  await check('.refund-check output', /1,600/);
  await el('input[type=datetime-local]').fill(localDate(3));
  await check('.refund-check output', /0\.00/);
  console.log(width, 'academic, pricing, PDF and cancellation checks passed');
  await at('/pay?tier=1&track=app');
  await check('.due output', /24,999/);
  await press('Advance deposit');
  await el('.transfer-amount input').fill('3500');
  await check('.due output', /3,500/);
  const target = new URL(await el('.upi-apps a:last-child').getAttribute('href'));
  assert.equal(target.searchParams.get('pa'), '7507156183@axl');
  assert.equal(target.searchParams.get('am'), '3500.00');
  await page.evaluate(() => {
    window.offset = 301000;
  });
  await el('.payment-error').waitFor();
  assert.equal(await el('.payment-slip .hot').isEnabled(), false);
  await press('New session');
  await press('I’ve completed the payment');
  await check('.payment-fields [role=alert]', /10-digit/);
  await el('#mobile-number').fill('9876543210');
  await el('#utr').fill('123456789012');
  await press('I’ve completed the payment');
  await check('#receipt-sheet', /Pending verification/);
  await check('#receipt-sheet', /3,500.00/);
  await shot('ack');
  const receipt = await download(() => press('Download PDF'));
  assert.match(receipt.name, /^SSC-.*\.pdf$/);
  assert.match(receipt.text, /Pending verification/);
  await context.close();
  console.log(width, 'pending UPI receipt and expiry checks passed');
}
try {
  const widths = process.argv
    .slice(2)
    .filter((s) => /^\d+$/.test(s))
    .map(Number);
  for (const width of widths.length ? widths : [1440, 390]) await run(width);
} finally {
  await browser.close();
  if (issues.size) console.log([...issues]);
}
assert.equal(issues.size, 0, 'Resolve interaction findings');
