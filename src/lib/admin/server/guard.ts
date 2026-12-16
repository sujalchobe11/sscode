// Session guard for console API routes (Cloudflare Pages Functions).
import { adminFromHash, sessionHash } from './auth';
import type { SupabaseClient } from '@supabase/supabase-js';
import { reply, sameOrigin } from './http';
import { SESSION_ENDED } from './rpc';
import { supabaseFor, type ConsoleEnv } from './supabase';

type Guarded =
  | {
      admin: NonNullable<Awaited<ReturnType<typeof adminFromHash>>>;
      hash: string;
      supabase: SupabaseClient;
      error?: undefined;
    }
  | { admin?: undefined; hash?: undefined; supabase?: undefined; error: Response };

/** Rejects cross-site writes and requests without a valid session cookie. */
export async function guard(request: Request, env: ConsoleEnv): Promise<Guarded> {
  if (request.method !== 'GET' && !sameOrigin(request)) {
    return { error: reply({ error: 'Cross-site request blocked.' }, 403) };
  }
  const supabase = supabaseFor(env);
  if (!supabase) {
    return {
      error: reply(
        { error: 'The console API is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.' },
        503,
      ),
    };
  }
  const hash = await sessionHash(request);
  const admin = hash ? await adminFromHash(supabase, hash) : null;
  if (!admin || !hash) return { error: reply({ error: SESSION_ENDED }, 401) };
  return { admin, hash, supabase };
}

export type { ConsoleEnv };
