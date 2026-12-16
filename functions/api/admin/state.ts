import { sessionHash, setupToken } from '../../../src/lib/admin/server/auth';
import { reply } from '../../../src/lib/admin/server/http';
import { rpcErrorResponse, rpcRow } from '../../../src/lib/admin/server/rpc';
import { buildSnapshot, unconfiguredSnapshot, type RawSnapshot } from '../../../src/lib/admin/server/snapshot';
import { supabaseFor, type ConsoleEnv } from '../../../src/lib/admin/server/supabase';

type Context = { request: Request; env: ConsoleEnv };

/**
 * GET /api/admin/state — one consistent read of the whole console.
 * Signed-out requests get `{ admin: null, setup, tokenRequired }` only.
 */
export async function onRequestGet({ request, env }: Context): Promise<Response> {
  const supabase = supabaseFor(env);
  if (!supabase) return reply(unconfiguredSnapshot());

  const hash = await sessionHash(request);
  const { data, error } = await supabase.rpc('console_snapshot', { p_session_hash: hash });
  if (error) return rpcErrorResponse(error);

  const raw = rpcRow<RawSnapshot>(data) ?? {};
  return reply(buildSnapshot(raw, Boolean(setupToken(env))));
}
