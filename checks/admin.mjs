// Studio console end-to-end checks against the console API.
// The console is backed by Supabase through /api/admin/* (Cloudflare Pages
// Functions), so the check records its temporary administrator and removes
// everything it creates, including any sample data it loads. It reads
// DATABASE_URL (see checks/db.mjs) for setup and cleanup, and runs against a
// preview served by `wrangler pages dev out` with SUPABASE_URL and
// SUPABASE_SERVICE_ROLE_KEY set (or the deployed pages URL via APP_URL).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { TEST_MOBILE, cleanTestRecords, withDb } from './db.mjs';

const require = createRequire(new URL('../sscode/package.json', import.meta.url));
const { chromium } = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;
const base = process.env.APP_URL || 'http://127.0.0.1:3000';
const started = new Date(Date.now() - 1000);
const qa = { name: 'QA Console', email: 'qa-console@example.com', password: 'Console-QA-2026!' };
const teammate = { name: 'QA Teammate', email: 'qa-teammate@example.com', password: 'Teammate-QA-2026!' };
const rotated = 'Console-QA-Rotated-2026!';
const issues = [];

async function audit(page, label) {
  // Next.js swaps <title> during soft navigations; audit the settled document.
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
const pendingSamples = () =>
  withDb(async (db) =>
    (
      await db.query(
        "select id from public.payments where sample and status = 'pending' order by created_at desc",
      )
    ).rows.map((row) => row.id),
  );

// The console is noindex in metadata and stays out of the sitemap.
const adminHtml = await (await fetch(`${base}/admin`)).text();
assert.match(adminHtml, /<meta name="robots" content="noindex, nofollow"\/>/);
assert.ok(
  !(await (await fetch(`${base}/sitemap.xml`)).text()).includes('/admin'),
  'console stays out of the sitemap',
);

// The console API answers, refuses signed-out callers and blocks cross-site writes.
const stateResponse = await fetch(`${base}/api/admin/state`);
const state = await stateResponse.json();
assert.equal(
  stateResponse.status,
  200,
  `console API state failed: ${state.error ?? stateResponse.status}. Serve the preview with wrangler pages dev and the Supabase bindings.`,
);
assert.equal(state.configured, true, 'console API needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
assert.equal(state.admin, null, 'signed-out request has no administrator');
assert.equal((await fetch(`${base}/api/admin/export`)).status, 401, 'export requires a session');
const crossSite = await fetch(`${base}/api/admin/auth`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'sec-fetch-site': 'cross-site' },
  body: JSON.stringify({ intent: 'login', email: qa.email, password: qa.password }),
});
assert.equal(crossSite.status, 403, 'cross-site writes are refused');

// What the console database held before this run.
const before = await withDb(async (db) => ({
  admins: Number((await db.query('select count(*)::int as n from public.admins')).rows[0].n),
  sample: Number(
    (
      await db.query(
        'select (select count(*) from public.payments where sample) + (select count(*) from public.inquiries where sample) as n',
      )
    ).rows[0].n,
  ),
}));
if (before.admins > 0) {
  // An existing console: reset the temporary administrator's password through
  // pgcrypto so this check never needs the real one.
  await withDb((db) =>
    db.query(
      `insert into public.admins (email, name, password_hash)
       values ($1, $2, extensions.crypt($3, extensions.gen_salt('bf', 4)))
       on conflict (email) do update
         set password_hash = excluded.password_hash, name = excluded.name`,
      [qa.email, qa.name, qa.password],
    ),
  );
}

const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  watch(page, 'console');
  page.on('dialog', (dialog) => dialog.accept());

  // 1. First-run setup on an empty database, or sign in to the existing console.
  await page.goto(`${base}/admin`, { waitUntil: 'networkidle' });
  if (before.admins === 0) {
    await page.getByRole('heading', { name: 'Create the first administrator' }).waitFor();
    await audit(page, 'setup');
    await page.getByLabel('Your name').fill(qa.name);
    await page.getByLabel('Email').fill(qa.email);
    await page.getByLabel('Password', { exact: true }).fill(qa.password);
    await page.getByLabel('Confirm password').fill('a-different-password');
    await page.getByRole('button', { name: 'Create account' }).click();
    await page
      .getByRole('alert')
      .filter({ hasText: /don’t match/ })
      .waitFor();
    await page.getByLabel('Confirm password').fill(qa.password);
    await page.getByRole('button', { name: 'Create account' }).click();
  } else {
    await page.getByRole('heading', { name: 'Sign in to the console' }).waitFor();
    await audit(page, 'sign-in');
    await page.getByLabel('Email').fill(qa.email);
    await page.getByLabel('Password', { exact: true }).fill('not-the-password');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page
      .getByRole('alert')
      .filter({ hasText: /incorrect/ })
      .waitFor();
    await page.getByLabel('Password', { exact: true }).fill(qa.password);
    await page.getByRole('button', { name: 'Sign in' }).click();
  }
  await page.getByRole('heading', { name: 'Studio overview' }).waitFor();
  console.log('authentication passed');

  // 2. Sample data feeds every widget on the overview.
  if (before.sample === 0) {
    await page.goto(`${base}/admin/settings`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /load sample data/i }).click();
    await toast(page, /Loaded \d+ sample records/);
    await page.goto(`${base}/admin`, { waitUntil: 'networkidle' });
  }
  await page.waitForFunction(() => document.querySelector('.dot-board canvas')?.dataset.ready === 'true');
  assert.notEqual(await page.locator('.kpi-hot strong').innerText(), '₹0');
  assert.equal(await page.locator('.funnel li').count(), 5);
  assert.ok((await page.locator('.feed li').count()) > 0);
  assert.ok((await page.locator('.queue li').count()) > 0);
  await audit(page, 'overview');
  console.log('overview passed');

  // 3. Payments: details panel, note, verify, bulk reject, tabs, search and export.
  // Only sample payments are touched, so real studio records are never changed.
  let pending = await pendingSamples();
  if (pending.length < 2) {
    await page.goto(`${base}/admin/settings`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /load sample data/i }).click();
    await toast(page, /Loaded \d+ sample records/);
    pending = await pendingSamples();
  }
  assert.ok(pending.length >= 2, 'sample data has pending payments');
  const [firstId, secondId] = pending;
  await page.goto(`${base}/admin/payments?status=pending&q=${firstId}`, { waitUntil: 'networkidle' });
  const first = page.locator(`tbody tr[data-order="${firstId}"]`);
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
  // The change is persisted server-side, not just in this tab.
  const saved = await withDb(
    async (db) =>
      (
        await db.query('select status, note from public.payments where id = $1', [firstId])
      ).rows[0],
  );
  assert.equal(saved?.status, 'verified', 'verification is stored in the database');
  assert.equal(saved?.note, 'Matched with the bank statement.');

  await page.goto(`${base}/admin/payments?status=pending`, { waitUntil: 'networkidle' });
  const second = page.locator(`tbody tr[data-order="${secondId}"]`);
  await second.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Reject 1' }).click();
  await toast(page, new RegExp(`${secondId} rejected`));
  const rejected = await withDb(
    async (db) => (await db.query('select status from public.payments where id = $1', [secondId])).rows[0],
  );
  assert.equal(rejected?.status, 'rejected', 'rejection is stored in the database');

  await page.getByRole('link', { name: /^Verified/ }).click();
  await page.locator(`tbody tr[data-order="${firstId}"]`).waitFor();
  await page.getByLabel('Search payments').fill(firstId.slice(-6));
  await page.waitForURL(/q=/);
  await page.waitForFunction(() => document.querySelectorAll('tbody tr').length === 1);
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: /Export CSV/ }).click(),
  ]);
  const csv = await (await import('node:fs/promises')).readFile(await file.path(), 'utf8');
  assert.match(csv, /^\uFEFF?Order ID,Status,Amount/);
  assert.ok(csv.includes(firstId), 'export contains the verified payment');
  assert.match(file.suggestedFilename(), /^ss-code-hub-payments-verified-\d{4}-\d{2}-\d{2}\.csv$/);
  await audit(page, 'payments');
  console.log('payments passed');

  // 4. Project briefs board: arrow move, drag and drop, stage picker, note, filter.
  await page.goto(`${base}/admin/leads`, { waitUntil: 'networkidle' });
  // Use a sample brief so real briefs stay untouched.
  const card = page.locator('.lane[data-stage="new"] .card', { has: page.locator('.c-badge') }).first();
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
  const moved = await withDb(
    async (db) =>
      (
        await db.query(
          'select stage, note from public.inquiries where name = $1 and sample = true order by id limit 1',
          [who],
        )
      ).rows[0],
  );
  assert.equal(moved?.stage, 'won', 'stage change is stored in the database');
  assert.equal(moved?.note, 'Signed the proposal.');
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
  if (before.sample === 0) {
    await page.getByRole('button', { name: /Clear sample data/ }).click();
    await toast(page, /Removed \d+ sample records/);
  }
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

  // 7. Sign out (ends the server session), then sign in with the rotated password.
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
  await cleanTestRecords(started);
  await withDb(async (db) => {
    const ids = (
      await db.query('select id from public.admins where email = any($1)', [[qa.email, teammate.email]])
    ).rows.map((r) => r.id);
    if (before.sample === 0) {
      await db.query('delete from public.payments where sample');
      await db.query('delete from public.inquiries where sample');
    }
    await db.query('delete from public.admin_activity where admin_id = any($1)', [ids]);
    await db.query('delete from public.admin_sessions where admin_id = any($1)', [ids]);
    await db.query('delete from public.admins where id = any($1)', [ids]);
  });
  if (issues.length) console.log(issues);
}
assert.deepEqual(issues, [], 'Resolve console findings');
console.log('Studio console checks passed; test records removed.');
