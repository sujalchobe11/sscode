// Direct database access for browser-test setup and cleanup.
// The console API keeps its data in Supabase Postgres, so checks/admin.mjs reads
// DATABASE_URL from the environment (or the project .env file) to inspect and
// clean up what it created. Nothing else in the check touches the database.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { Client } = require('pg');

export const TEST_MOBILE = '9876543210';
const TEST_EMAILS = ['qa@example.com', 'test@example.com', 'qa-visitor@example.com'];

function databaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  try {
    const env = readFileSync(new URL('../.env', import.meta.url), 'utf8');
    return env
      .match(/^DATABASE_URL=(.*)$/m)?.[1]
      ?.trim()
      .replace(/^['"]|['"]$/g, '');
  } catch {
    return undefined;
  }
}

export async function withDb(task) {
  const url = databaseUrl();
  if (!url) {
    throw new Error(
      'checks/admin.mjs needs DATABASE_URL for test setup and cleanup (the Supabase Postgres connection string).',
    );
  }
  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    return await task(client);
  } finally {
    await client.end();
  }
}

/** Removes test receipts, briefs and their activity created since `since`. */
export async function cleanTestRecords(since) {
  await withDb(async (db) => {
    const ready = await db.query("select to_regclass('public.payments') as t");
    if (!ready.rows[0].t) return;
    const orders = await db.query(
      'delete from public.payments where mobile = $1 and sample = false and created_at >= $2 returning id',
      [TEST_MOBILE, since],
    );
    const briefs = await db.query(
      'delete from public.inquiries where email = any($1) and sample = false and created_at >= $2 returning id',
      [TEST_EMAILS, since],
    );
    const targets = [
      ...orders.rows.map((r) => r.id),
      ...briefs.rows.map((r) => `INQ-${String(r.id).padStart(5, '0')}`),
    ];
    if (targets.length)
      await db.query('delete from public.admin_activity where created_at >= $1 and target = any($2)', [
        since,
        targets,
      ]);
  });
}
