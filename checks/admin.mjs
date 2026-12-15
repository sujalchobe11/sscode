// Studio console end-to-end checks against the static export.
// The console keeps its records in the browser (localStorage), so each fresh
// browser context starts empty and nothing leaves the test browser.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../sscode/package.json', import.meta.url));
const { chromium } = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;
const base = process.env.APP_URL || 'http://127.0.0.1:3000';
const qa = { name: 'QA Console', email: 'qa-console@example.com', password: 'Console-QA-2026!' };
const teammate = { name: 'QA Teammate', email: 'qa-teammate@example.com', password: 'Teammate-QA-2026!' };
const rotated = 'Console-QA-Rotated-2026!';
const issues = [];

async function audit(page, label) {
  await page.waitForFunction(() => document.title.length > 0);
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  for (const v of violations)
    issues.push(`${label} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join('; ')}`);
}
function watch(page, label) {
  page.setDefaultTimeout(8000);
  page.on('pageerror', (error) => issues.push(`${label} pageerror: ${error.message}`));
  page.on('console', (m) => {
    // /type/*.woff2 404s are pre-existing across the site.
    if (m.type() === 'error' && !/Failed to load resource/.test(m.text()))
      issues.push(`${label} console: ${m.text().slice(0, 200)}`);
  });
}
const toast = (page, pattern) => page.locator('.toast').filter({ hasText: pattern }).first().waitFor();
const noOverflow = async (page, width) =>
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);

// The console is noindex in metadata, sitemap and headers.
const adminHtml = await (await fetch(`${base}/admin`)).text();
assert.match(adminHtml, /<meta name="robots" content="noindex, nofollow"\/>/);
assert.ok(!(await (await fetch(`${base}/sitemap.xml`)).text()).includes('/admin'), 'console stays out of the sitemap');
assert.equal((await fetch(`${base}/api/admin/export`)).status, 404, 'no console API is served statically');

const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  watch(page, 'console');
  page.on('dialog', (dialog) => dialog.accept());

  // 1. First-run setup.
  await page.goto(`${base}/admin`, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Create the first administrator' }).waitFor();
  await audit(page, 'setup');
  await page.getByLabel('Your name').fill(qa.name);
  await page.getByLabel('Email').fill(qa.email);
  await page.getByLabel('Password', { exact: true }).fill(qa.password);
  await page.getByLabel('Confirm password').fill('a-different-password');
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.getByRole('alert').filter({ hasText: /don’t match/ }).waitFor();
  await page.getByLabel('Confirm password').fill(qa.password);
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.getByRole('heading', { name: 'Studio overview' }).waitFor();
  console.log('setup passed');

  // 2. Empty console, then sample data feeds every widget on the overview.
  await page.locator('.welcome').waitFor();
  await page.goto(`${base}/admin/settings`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Load sample data' }).click();
  await toast(page, /Loaded \d+ sample records/);
  await page.goto(`${base}/admin`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => document.querySelector('.dot-board canvas')?.dataset.ready === 'true');
  assert.notEqual(await page.locator('.kpi-hot strong').innerText(), '₹0');
  assert.equal(await page.locator('.funnel li').count(), 5);
  assert.ok((await page.locator('.feed li').count()) > 0);
  assert.ok((await page.locator('.queue li').count()) > 0);
  await audit(page, 'overview');
  console.log('overview passed');

  // 3. Payments: details panel, note, verify, bulk reject, tabs, search and export.
  await page.getByRole('link', { name: /^Payments/ }).click();
  await page.waitForURL('**/admin/payments**');
  const first = page.locator('tbody tr[data-status="pending"]').first();
  const firstId = await first.getAttribute('data-order');
  await first.locator('.order-id').click();
  const panel = page.locator('dialog.panel[open]');
  await panel.locator('.detail-kicker').filter({ hasText: firstId }).waitFor();
  await panel.getByLabel('Private note').fill('Matched with the bank statement.');
  await panel.getByRole('button', { name: 'Save note' }).click();
  await toast(page, /Note saved/);
  await audit(page, 'payment panel');
  await panel.getByRole('button', { name: 'Verify payment' }).click();
  await toast(page, new RegExp(`${firstId} verified`));
  await page.keyboard.press('Escape');
  await page.locator('dialog.panel[open]').waitFor({ state: 'hidden' });
  await page.waitForFunction((id) => !document.querySelector(`tbody tr[data-order="${id}"]`), firstId);
  const second = page.locator('tbody tr[data-status="pending"]').first();
  const secondId = await second.getAttribute('data-order');
  await second.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Reject 1' }).click();
  await toast(page, new RegExp(`${secondId} rejected`));
  await page.getByRole('link', { name: /^Verified/ }).click();
  await page.locator(`tbody tr[data-order="${firstId}"]`).waitFor();
  await page.getByLabel('Search payments').fill(firstId.slice(-6));
  await page.waitForURL(/q=/);
  await page.waitForFunction(() => document.querySelectorAll('tbody tr').length === 1);
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export CSV' }).click(),
  ]);
  const csv = await (await import('node:fs/promises')).readFile(await file.path(), 'utf8');
  assert.match(csv, /^\uFEFF?Order ID,Status,Amount/);
  assert.ok(csv.includes(firstId), 'export contains the verified payment');
  assert.match(file.suggestedFilename(), /^ss-code-hub-payments-verified-\d{4}-\d{2}-\d{2}\.csv$/);
  await audit(page, 'payments');
  console.log('payments passed');

  // 4. Project briefs board: arrow move, drag and drop, stage picker, note, filter.
  await page.getByRole('link', { name: /^Project briefs/ }).click();
  await page.waitForURL('**/admin/leads');
  const card = page.locator('.lane[data-stage="new"] .card').first();
  const who = await card.locator('.card-open strong').innerText();
  await card.hover();
  await card.getByRole('button', { name: `Move ${who} to Contacted` }).click();
  await toast(page, new RegExp(`${who} moved to Contacted`));
  const contacted = page.locator('.lane[data-stage="contacted"] .card', { hasText: who });
  await contacted.waitFor();
  await contacted.dragTo(page.locator('.lane[data-stage="proposal"]'));
  await toast(page, new RegExp(`${who} moved to Proposal sent`));
  const proposal = page.locator('.lane[data-stage="proposal"] .card', { hasText: who });
  await proposal.locator('.card-open').click();
  const drawer = page.locator('dialog.panel[open]');
  await drawer.getByRole('heading', { name: who }).waitFor();
  await drawer.getByRole('button', { name: 'Won', exact: true }).click();
  await toast(page, new RegExp(`${who} moved to Won`));
  await drawer.getByLabel('Private note').fill('Signed the proposal.');
  await drawer.getByRole('button', { name: 'Save note' }).click();
  await toast(page, /Note saved/);
  await audit(page, 'brief panel');
  await page.keyboard.press('Escape');
  await page.locator('.lane[data-stage="won"] .card', { hasText: who }).waitFor();
  await page.getByLabel('Filter briefs').fill(who);
  assert.equal(await page.locator('.card').count(), 1);
  await page.getByLabel('Filter briefs').fill('');
  await audit(page, 'briefs board');
  await page.getByRole('link', { name: /^Applications/ }).click();
  await page.waitForURL('**/admin/applications');
  assert.equal(await page.locator('.lane').count(), 5);
  await page.getByRole('heading', { name: 'Interview' }).waitFor();
  console.log('boards passed');

  // 5. Settings: add and remove a teammate, rotate the password, clear sample data.
  await page.getByRole('link', { name: 'Settings' }).click();
  await page.waitForURL('**/admin/settings');
  const add = page.locator('form', { has: page.getByRole('heading', { name: 'Add an administrator' }) });
  await add.getByLabel('Name', { exact: true }).fill(teammate.name);
  await add.getByLabel('Email address').fill(teammate.email);
  await add.getByLabel('Temporary password').fill(teammate.password);
  await add.getByRole('button', { name: 'Add administrator' }).click();
  await toast(page, /QA Teammate can now sign in/);
  await page.locator('.team li', { hasText: teammate.email }).waitFor();
  await audit(page, 'settings');
  await page.getByRole('button', { name: `Remove ${teammate.name}` }).click();
  await toast(page, /no longer has access/);
  await page.locator('.team li', { hasText: teammate.email }).waitFor({ state: 'detached' });
  await page.getByLabel('Current password').fill('not-the-password');
  await page.getByLabel('New password', { exact: true }).fill(rotated);
  await page.getByLabel('Confirm new password').fill(rotated);
  await page.getByRole('button', { name: 'Update password' }).click();
  await toast(page, /current password is incorrect/);
  await page.getByLabel('Current password').fill(qa.password);
  await page.getByRole('button', { name: 'Update password' }).click();
  await toast(page, /Password updated/);
  await page.getByRole('button', { name: /Clear sample data/ }).click();
  await toast(page, /Removed \d+ sample records/);
  console.log('settings passed');

  // 6. Phone layout keeps the same session.
  const phone = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
    storageState: await context.storageState(),
  });
  const mobile = await phone.newPage();
  watch(mobile, 'phone');
  await mobile.goto(`${base}/admin`, { waitUntil: 'networkidle' });
  await mobile.getByRole('heading', { name: 'Studio overview' }).waitFor();
  await noOverflow(mobile, 390);
  await audit(mobile, 'phone overview');
  await mobile.getByRole('button', { name: 'Open navigation' }).click();
  await mobile.locator('.rail').getByRole('link', { name: /^Payments/ }).click();
  await mobile.waitForURL('**/admin/payments**');
  await mobile.getByRole('heading', { name: 'Payments' }).waitFor();
  await noOverflow(mobile, 390);
  await audit(mobile, 'phone payments');
  await phone.close();
  console.log('phone layout passed');

  // 7. Sign out, then sign back in with the rotated password.
  await page.goto(`${base}/admin/settings`, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: 'Settings', exact: true }).waitFor();
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await page.getByRole('heading', { name: 'Sign in to the console' }).waitFor();
  await audit(page, 'sign-in');
  await page.getByLabel('Email').fill(qa.email);
  await page.getByLabel('Password', { exact: true }).fill('not-the-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('alert').filter({ hasText: /incorrect/ }).waitFor();
  await page.getByLabel('Password', { exact: true }).fill(rotated);
  await page.getByRole('button', { name: 'Sign in' }).click();
  // Signing in returns to the page where the session ended.
  await page.getByRole('heading', { name: 'Settings', exact: true }).waitFor();
  assert.match(page.url(), /\/admin\/settings$/);
  console.log('sign-out and rotated sign-in passed (returned to Settings)');
} finally {
  await browser.close();
  if (issues.length) console.log(issues);
}
assert.deepEqual(issues, [], 'Resolve console findings');
console.log('Studio console checks passed.');
