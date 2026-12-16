import { currentAdmin, endSession, newSession, setupToken } from '../../../src/lib/admin/server/auth';
import {
  allow,
  blocked,
  clientIp,
  emailPattern,
  field,
  forgive,
  readJson,
  reply,
  sameOrigin,
  strike,
} from '../../../src/lib/admin/server/http';
import { rpcErrorResponse, rpcRow } from '../../../src/lib/admin/server/rpc';
import { supabaseFor, type ConsoleEnv } from '../../../src/lib/admin/server/supabase';

type Context = { request: Request; env: ConsoleEnv };

const WINDOW = 15 * 60_000;

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  if (!sameOrigin(request)) return reply({ error: 'Cross-site request blocked.' }, 403);
  const body = await readJson(request, 4096);
  if (!body) return reply({ error: 'Send the form as JSON.' }, 400);

  const supabase = supabaseFor(env);
  if (!supabase) {
    return reply(
      { error: 'The console API is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.' },
      503,
    );
  }

  const ip = clientIp(request);
  const email = (field(body.email, 128) ?? '').toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (body.intent === 'setup') {
    if (!allow(`setup:${ip}`, 10, WINDOW))
      return reply({ error: 'Too many attempts. Wait a few minutes and try again.' }, 429);
    const token = setupToken(env);
    const supplied = field(body.token, 200);
    const name = field(body.name, 60);

    if (!name || name.length < 2) return reply({ error: 'Enter your name.' }, 422);
    if (!emailPattern.test(email)) return reply({ error: 'Enter a valid email address.' }, 422);
    if (password.length < 10 || password.length > 200)
      return reply({ error: 'Use a password of at least 10 characters.' }, 422);
    if (token && supplied !== token) return reply({ error: 'That setup code is incorrect.' }, 403);

    const session = await newSession(request);
    const { data, error } = await supabase.rpc('console_setup', {
      p_name: name,
      p_email: email,
      p_password: password,
      p_session_hash: session.hash,
      p_expires_at: session.expiresAt.toISOString(),
      p_user_agent: session.userAgent,
    });
    if (error) return rpcErrorResponse(error);
    const row = rpcRow<{ ok?: boolean }>(data);
    if (!row?.ok) return reply({ error: 'The console is already set up. Sign in instead.' }, 409);
    return reply({ ok: true }, 201, { 'Set-Cookie': session.cookie });
  }

  if (body.intent === 'login') {
    const byIp = `login-ip:${ip}`;
    const byEmail = `login-email:${email}`;
    if (blocked(byIp, 25, WINDOW) || blocked(byEmail, 8, WINDOW))
      return reply({ error: 'Too many failed attempts. Wait 15 minutes and try again.' }, 429);

    const session = await newSession(request);
    const { data, error } = await supabase.rpc('console_login', {
      p_email: emailPattern.test(email) ? email : '',
      p_password: password.slice(0, 200),
      p_session_hash: session.hash,
      p_expires_at: session.expiresAt.toISOString(),
      p_user_agent: session.userAgent,
    });
    if (error) return rpcErrorResponse(error);
    const row = rpcRow<{ ok?: boolean }>(data);
    if (!row?.ok) {
      strike(byIp);
      strike(byEmail);
      return reply({ error: 'Email or password is incorrect.' }, 401);
    }
    forgive(byEmail);
    return reply({ ok: true }, 200, { 'Set-Cookie': session.cookie });
  }

  return reply({ error: 'Unknown request.' }, 400);
}

export async function onRequestDelete({ request, env }: Context): Promise<Response> {
  if (!sameOrigin(request)) return reply({ error: 'Cross-site request blocked.' }, 403);
  const supabase = supabaseFor(env);
  if (!supabase) return reply({ error: 'The console API is not configured.' }, 503);

  const admin = await currentAdmin(request, supabase).catch(() => null);
  const cookie = await endSession(request, supabase, admin);
  return reply({ ok: true }, 200, { 'Set-Cookie': cookie });
}

