import { guard } from '../../../src/lib/admin/server/guard';
import { allow, emailPattern, field, readJson, reply } from '../../../src/lib/admin/server/http';
import { rpcErrorResponse, rpcRow, SESSION_ENDED } from '../../../src/lib/admin/server/rpc';
import type { ConsoleEnv } from '../../../src/lib/admin/server/supabase';

type Context = { request: Request; env: ConsoleEnv };

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  const g = await guard(request, env);
  if (g.error) return g.error;
  const { supabase, admin } = g;
  const hash = admin.sessionId;
  const adminId = admin.id;

  const body = await readJson(request, 4096);
  if (!body) return reply({ error: 'Send the form as JSON.' }, 400);

  if (body.intent === 'create') {
    const name = field(body.name, 60);
    const email = (field(body.email, 128) ?? '').toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    if (!name || name.length < 2) return reply({ error: 'Enter their name.' }, 422);
    if (!emailPattern.test(email)) return reply({ error: 'Enter a valid email address.' }, 422);
    if (password.length < 10 || password.length > 200)
      return reply({ error: 'Use a temporary password of at least 10 characters.' }, 422);

    const { data, error } = await supabase.rpc('console_team_create', {
      p_session_hash: hash,
      p_name: name,
      p_email: email,
      p_password: password,
    });
    if (error) return rpcErrorResponse(error);
    const row = rpcRow<{ ok?: boolean; code?: string }>(data);
    if (!row?.ok) {
      if (row?.code === 'exists') return reply({ error: 'That email already has access.' }, 409);
      if (row?.code === 'unauthorized') return reply({ error: SESSION_ENDED }, 401);
      return reply({ error: 'The console database request failed. Try again.' }, 502);
    }
    return reply({ ok: true }, 201);
  }

  if (body.intent === 'password') {
    const current = typeof body.current === 'string' ? body.current : '';
    const next = typeof body.next === 'string' ? body.next : '';
    if (next.length < 10 || next.length > 200)
      return reply({ error: 'Use at least 10 characters for the new password.' }, 422);
    if (!allow(`password:${adminId}`, 6, 15 * 60_000))
      return reply({ error: 'Too many attempts. Wait a few minutes and try again.' }, 429);

    const { data, error } = await supabase.rpc('console_team_password', {
      p_session_hash: hash,
      p_current: current,
      p_next: next,
    });
    if (error) return rpcErrorResponse(error);
    const row = rpcRow<{ ok?: boolean; code?: string }>(data);
    if (!row?.ok) {
      if (row?.code === 'bad_password') return reply({ error: 'Your current password is incorrect.' }, 403);
      if (row?.code === 'unauthorized') return reply({ error: SESSION_ENDED }, 401);
      return reply({ error: 'The console database request failed. Try again.' }, 502);
    }
    return reply({ ok: true });
  }

  if (body.intent === 'revoke') {
    const { data, error } = await supabase.rpc('console_team_revoke', { p_session_hash: hash });
    if (error) return rpcErrorResponse(error);
    const row = rpcRow<{ ok?: boolean; count?: number; code?: string }>(data);
    if (!row?.ok) {
      if (row?.code === 'unauthorized') return reply({ error: SESSION_ENDED }, 401);
      return reply({ error: 'The console database request failed. Try again.' }, 502);
    }
    return reply({ ok: true, count: Number(row?.count ?? 0) });
  }

  return reply({ error: 'Unknown request.' }, 400);
}

export async function onRequestDelete({ request, env }: Context): Promise<Response> {
  const g = await guard(request, env);
  if (g.error) return g.error;
  const { supabase, admin } = g;
  const hash = admin.sessionId;

  const body = await readJson(request, 1024);
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id <= 0) return reply({ error: 'Choose an administrator.' }, 422);

  const { data, error } = await supabase.rpc('console_team_remove', {
    p_session_hash: hash,
    p_id: id,
  });
  if (error) return rpcErrorResponse(error);
  const row = rpcRow<{ ok?: boolean; code?: string }>(data);
  if (!row?.ok) {
    if (row?.code === 'self')
      return reply({ error: 'You can’t remove your own access. Ask another administrator.' }, 409);
    if (row?.code === 'last') return reply({ error: 'The console needs at least one administrator.' }, 409);
    if (row?.code === 'not_found') return reply({ error: 'That administrator no longer exists.' }, 404);
    if (row?.code === 'unauthorized') return reply({ error: SESSION_ENDED }, 401);
    return reply({ error: 'The console database request failed. Try again.' }, 502);
  }
  return reply({ ok: true });
}

