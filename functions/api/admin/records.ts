import { guard } from '../../../src/lib/admin/server/guard';
import { field, readJson, reply } from '../../../src/lib/admin/server/http';
import { rpcErrorResponse, rpcRow, SESSION_ENDED } from '../../../src/lib/admin/server/rpc';
import type { ConsoleEnv } from '../../../src/lib/admin/server/supabase';

type Context = { request: Request; env: ConsoleEnv };

const statuses = ['pending', 'verified', 'rejected'] as const;
type Status = (typeof statuses)[number];

/** Maps a SQL result code to the JSON error the console shows. */
function codeReply(code: string | undefined, messages: Record<string, [string, number]>) {
  if (!code) return null;
  const hit = messages[code];
  if (!hit) return reply({ error: 'The console database returned an unexpected result.' }, 502);
  return reply({ error: hit[0] }, hit[1]);
}

export async function onRequestPatch({ request, env }: Context): Promise<Response> {
  const g = await guard(request, env);
  if (g.error) return g.error;
  const { supabase, admin } = g;
  const hash = admin.sessionId;

  const body = await readJson(request, 8192);
  if (!body) return reply({ error: 'Send changes as JSON.' }, 400);

  if (body.type === 'payment') {
    const ids = Array.isArray(body.ids)
      ? [
          ...new Set(
            body.ids.filter((id): id is string => typeof id === 'string' && id.length > 0 && id.length <= 24),
          ),
        ].slice(0, 100)
      : [];
    if (!ids.length) return reply({ error: 'Choose at least one payment.' }, 422);

    let status: Status | undefined;
    if (body.status !== undefined) {
      status = statuses.find((s) => s === body.status);
      if (!status) return reply({ error: 'Unknown payment status.' }, 422);
    }
    let note: string | null = null;
    if (body.note !== undefined) {
      note = field(body.note, 1000);
      if (note === null) return reply({ error: 'Keep notes under 1,000 characters.' }, 422);
    }
    if (!status && note === null) return reply({ error: 'Nothing to change.' }, 422);

    const { data, error } = await supabase.rpc('console_payment_patch', {
      p_session_hash: hash,
      p_ids: ids,
      p_status: status ?? null,
      p_set_note: note !== null,
      p_note: note,
    });
    if (error) return rpcErrorResponse(error);
    const row = rpcRow<{ ok?: boolean; count?: number; code?: string }>(data);
    if (!row?.ok) {
      const response = codeReply(row?.code, {
        unauthorized: [SESSION_ENDED, 401],
        not_found: ['Those payments no longer exist.', 404],
        invalid_status: ['Unknown payment status.', 422],
        nothing: ['Nothing to change.', 422],
      });
      if (response) return response;
    }
    return reply({ ok: true, count: Number(row?.count ?? 0) });
  }

  if (body.type === 'inquiry') {
    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) return reply({ error: 'Choose a card.' }, 422);

    let stage: string | null = null;
    if (body.stage !== undefined) {
      if (typeof body.stage !== 'string') return reply({ error: 'Unknown stage.' }, 422);
      stage = body.stage;
    }
    let note: string | null = null;
    if (body.note !== undefined) {
      note = field(body.note, 2000);
      if (note === null) return reply({ error: 'Keep notes under 2,000 characters.' }, 422);
    }
    if (stage === null && note === null) return reply({ error: 'Nothing to change.' }, 422);

    const { data, error } = await supabase.rpc('console_inquiry_patch', {
      p_session_hash: hash,
      p_id: id,
      p_set_stage: stage !== null,
      p_stage: stage,
      p_set_note: note !== null,
      p_note: note,
    });
    if (error) return rpcErrorResponse(error);
    const row = rpcRow<{ ok?: boolean; code?: string }>(data);
    if (!row?.ok) {
      const response = codeReply(row?.code, {
        unauthorized: [SESSION_ENDED, 401],
        not_found: ['That card no longer exists.', 404],
        invalid_stage: ['Unknown stage.', 422],
        nothing: ['Nothing to change.', 422],
      });
      if (response) return response;
    }
    return reply({ ok: true });
  }

  return reply({ error: 'Unknown record type.' }, 400);
}

export async function onRequestDelete({ request, env }: Context): Promise<Response> {
  const g = await guard(request, env);
  if (g.error) return g.error;
  const { supabase, admin } = g;
  const hash = admin.sessionId;

  const body = await readJson(request, 1024);

  if (body?.type === 'payment' && typeof body.id === 'string') {
    const { data, error } = await supabase.rpc('console_payment_delete', {
      p_session_hash: hash,
      p_id: body.id,
    });
    if (error) return rpcErrorResponse(error);
    const row = rpcRow<{ ok?: boolean; code?: string }>(data);
    if (!row?.ok) {
      const response = codeReply(row?.code, {
        unauthorized: [SESSION_ENDED, 401],
        not_found: ['That payment no longer exists.', 404],
      });
      if (response) return response;
    }
    return reply({ ok: true });
  }

  if (body?.type === 'inquiry' && Number.isInteger(body.id)) {
    const { data, error } = await supabase.rpc('console_inquiry_delete', {
      p_session_hash: hash,
      p_id: body.id,
    });
    if (error) return rpcErrorResponse(error);
    const row = rpcRow<{ ok?: boolean; code?: string }>(data);
    if (!row?.ok) {
      const response = codeReply(row?.code, {
        unauthorized: [SESSION_ENDED, 401],
        not_found: ['That card no longer exists.', 404],
      });
      if (response) return response;
    }
    return reply({ ok: true });
  }

  return reply({ error: 'Choose a record to delete.' }, 400);
}

