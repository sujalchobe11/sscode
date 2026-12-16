// Server-only auth helpers for the console API (Cloudflare Pages Functions).
// Password hashing and verification run inside Supabase Postgres (pgcrypto),
// called through PostgREST RPC, so the Worker never spends CPU on bcrypt.
import type { SupabaseClient } from '@supabase/supabase-js';
import { SESSION_COOKIE, clearSessionCookie, readCookie, sessionCookie } from './http';
import type { ConsoleEnv } from './supabase';

const SESSION_DAYS = 7;

const encoder = new TextEncoder();

function base64url(bytes: Uint8Array) {
  let text = '';
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function hex(bytes: Uint8Array) {
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function randomBytes(length: number) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

export async function digestToken(token: string) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(token));
  return hex(new Uint8Array(digest));
}

export type SessionAdmin = { id: number; name: string; email: string; sessionId: string };

type SessionResult = {
  ok?: boolean;
  id?: number;
  name?: string;
  email?: string;
  session_id?: string;
};

/** SHA-256 of the session cookie token, or null when the request has no cookie. */
export async function sessionHash(request: Request): Promise<string | null> {
  const token = readCookie(request, SESSION_COOKIE);
  if (!token || token.length > 128) return null;
  return digestToken(token);
}

/** Resolves the administrator for a session token hash (SHA-256 of the cookie). */
export async function adminFromHash(
  supabase: SupabaseClient,
  hash: string,
): Promise<SessionAdmin | null> {
  const { data, error } = await supabase.rpc('console_session', { p_session_hash: hash });
  if (error || !data) return null;
  const row = (Array.isArray(data) ? data[0] : data) as SessionResult;
  if (!row?.ok || !row.id) return null;
  return {
    id: row.id,
    name: row.name ?? '',
    email: row.email ?? '',
    sessionId: row.session_id ?? hash,
  };
}

/** Resolves the signed-in administrator from the session cookie. */
export async function currentAdmin(
  request: Request,
  supabase: SupabaseClient,
): Promise<SessionAdmin | null> {
  const hash = await sessionHash(request);
  if (!hash) return null;
  return adminFromHash(supabase, hash);
}

export type NewSession = {
  hash: string;
  expiresAt: Date;
  userAgent: string;
  cookie: string;
};

/**
 * Builds a fresh session token. The SQL function stores the hash and the
 * response sets the raw token in an httpOnly cookie.
 */
export async function newSession(request: Request): Promise<NewSession> {
  const token = base64url(randomBytes(32));
  const hash = await digestToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  return {
    hash,
    expiresAt,
    userAgent: (request.headers.get('user-agent') ?? '').slice(0, 180),
    cookie: sessionCookie(request, token, expiresAt),
  };
}

export async function endSession(
  request: Request,
  supabase: SupabaseClient,
  admin: SessionAdmin | null,
) {
  if (admin) await supabase.rpc('console_logout', { p_session_hash: admin.sessionId });
  return clearSessionCookie(request);
}

/** Optional. When set, first-run setup requires this code. */
export const setupToken = (env: ConsoleEnv) => (env.ADMIN_SETUP_TOKEN ?? '').trim();
