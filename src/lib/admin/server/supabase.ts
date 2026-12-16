// Server-only Supabase client for the console API (Cloudflare Pages Functions).
// Uses the service-role / secret key, so it must never be imported from browser code.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type ConsoleEnv = {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  ADMIN_SETUP_TOKEN?: string;
};

const clients = new Map<string, SupabaseClient>();

const isNewApiKey = (key: string) => key.startsWith('sb_secret_') || key.startsWith('sb_publishable_');

/**
 * New-format Supabase keys (`sb_secret_…`) are not JWTs: they belong on the
 * `apikey` header only. The SDK also copies the key to `Authorization: Bearer`,
 * so drop that copy to keep the Supabase gateway from parsing it as a JWT.
 */
function keySafeFetch(key: string): typeof fetch | undefined {
  if (!isNewApiKey(key)) return undefined;
  return (input, init) => {
    const source = init?.headers ?? (input instanceof Request ? input.headers : undefined);
    const headers = new Headers(source);
    const bearer = headers.get('authorization');
    if (bearer && bearer.startsWith('Bearer sb_')) headers.delete('authorization');
    return fetch(input, { ...init, headers });
  };
}

/** Returns null when the deployment has not been given Supabase credentials. */
export function supabaseFor(env: ConsoleEnv): SupabaseClient | null {
  const url = (env.SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
  const key = (env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();
  if (!url || !key) return null;
  try {
    new URL(url);
  } catch {
    return null;
  }
  const id = `${url}\n${key}`;
  const cached = clients.get(id);
  if (cached) return cached;
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: keySafeFetch(key),
      headers: { 'x-application-name': 'sscode-console' },
    },
  });
  if (clients.size > 8) clients.clear();
  clients.set(id, client);
  return client;
}

export const NOT_CONFIGURED =
  'The console API is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Cloudflare Pages.';
