// Helpers for calling the console SQL functions through Supabase's PostgREST
// RPC endpoint (Cloudflare Pages Functions, server-only).
import { reply } from './http';

export const MIGRATION_HINT =
  'The console database is not set up yet. Run supabase/migrations/20261215000000_studio_console.sql in the Supabase SQL editor.';

export const SESSION_ENDED = 'Your session has ended. Sign in again.';

export const DATABASE_FAILED = 'The console database request failed. Try again.';

/** Unwraps an RPC value that may come back as a single object or a one-row array. */
export function rpcRow<T>(data: unknown): T | null {
  if (!data) return null;
  const row = Array.isArray(data) ? data[0] : data;
  return row && typeof row === 'object' ? (row as T) : null;
}

type RpcError = { code?: string; message?: string } | null | undefined;

export function missingFunction(error: RpcError) {
  if (!error) return false;
  if (error.code === '42883' || error.code === 'PGRST202') return true;
  return /Could not find the function|does not exist/i.test(error.message ?? '');
}

/** Maps a transport or SQL error to the JSON reply the console expects. */
export function rpcErrorResponse(error: RpcError): Response {
  if (missingFunction(error)) return reply({ error: MIGRATION_HINT }, 503);
  // PostgREST reports a schema-cache miss for a function added after the cache
  // was built; the migration hint tells the operator what to run.
  if (/schema cache/i.test(error?.message ?? '')) return reply({ error: MIGRATION_HINT }, 503);
  return reply({ error: DATABASE_FAILED }, 502);
}
