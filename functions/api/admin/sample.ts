import { guard } from '../../../src/lib/admin/server/guard';
import { reply } from '../../../src/lib/admin/server/http';
import { rpcErrorResponse, rpcRow, SESSION_ENDED } from '../../../src/lib/admin/server/rpc';
import type { ConsoleEnv } from '../../../src/lib/admin/server/supabase';

type Context = { request: Request; env: ConsoleEnv };

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  const g = await guard(request, env);
  if (g.error) return g.error;

  const { data, error } = await g.supabase.rpc('console_sample_load', {
    p_session_hash: g.admin.sessionId,
  });
  if (error) return rpcErrorResponse(error);
  const row = rpcRow<{ ok?: boolean; count?: number; code?: string }>(data);
  if (!row?.ok) {
    if (row?.code === 'unauthorized') return reply({ error: SESSION_ENDED }, 401);
    return reply({ error: 'The console database request failed. Try again.' }, 502);
  }
  const total = Number(row.count ?? 0);
  return reply({
    ok: true,
    message: `Loaded ${total} sample records. Clear them any time from Settings.`,
  });
}

export async function onRequestDelete({ request, env }: Context): Promise<Response> {
  const g = await guard(request, env);
  if (g.error) return g.error;

  const { data, error } = await g.supabase.rpc('console_sample_clear', {
    p_session_hash: g.admin.sessionId,
  });
  if (error) return rpcErrorResponse(error);
  const row = rpcRow<{ ok?: boolean; removed?: number; code?: string }>(data);
  if (!row?.ok) {
    if (row?.code === 'unauthorized') return reply({ error: SESSION_ENDED }, 401);
    return reply({ error: 'The console database request failed. Try again.' }, 502);
  }
  const removed = Number(row.removed ?? 0);
  return reply({
    ok: true,
    message: removed ? `Removed ${removed} sample records.` : 'There was no sample data to remove.',
  });
}

