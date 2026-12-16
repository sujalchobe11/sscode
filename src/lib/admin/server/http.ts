// Request helpers for the console API (Cloudflare Pages Functions).
// In-memory rate buckets live per Worker isolate, the same trade-off the
// studio console server build made.

const buckets = new Map<string, number[]>();

function recent(key: string, windowMs: number) {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length) buckets.set(key, hits);
  else buckets.delete(key);
  if (buckets.size > 4000) {
    for (const [k, list] of buckets) if (!list.some((t) => now - t < 3_600_000)) buckets.delete(k);
  }
  return hits;
}

/** Records a hit. Returns false once the key has used its allowance in the window. */
export function allow(key: string, max: number, windowMs: number) {
  const hits = recent(key, windowMs);
  if (hits.length >= max) return false;
  buckets.set(key, [...hits, Date.now()]);
  return true;
}
export const blocked = (key: string, max: number, windowMs: number) => recent(key, windowMs).length >= max;
export function strike(key: string) {
  buckets.set(key, [...(buckets.get(key) ?? []), Date.now()]);
}
export function forgive(key: string) {
  buckets.delete(key);
}

export function clientIp(request: Request) {
  return (
    request.headers.get('cf-connecting-ip')?.trim() ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'local'
  );
}

/**
 * Blocks cross-site browser requests. Browsers send Sec-Fetch-Site on every fetch;
 * older ones fall back to comparing Origin with the forwarded host.
 */
export function sameOrigin(request: Request) {
  const site = request.headers.get('sec-fetch-site');
  if (site) return site === 'same-origin';
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function readJson(request: Request, limit = 16_384): Promise<Record<string, unknown> | null> {
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) return null;
  const text = await request.text();
  if (text.length > limit) return null;
  try {
    const value: unknown = JSON.parse(text || '{}');
    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function reply(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

/** Trimmed string up to `max` characters: '' when absent, null when too long. */
export function field(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return '';
  const text = value.trim();
  return text.length > max ? null : text;
}

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SESSION_COOKIE = 'ssc_console';

export function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get('cookie');
  if (!header) return null;
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return null;
}

function isSecureRequest(request: Request) {
  const proto = (request.headers.get('x-forwarded-proto') ?? '').split(',')[0]?.trim();
  if (proto) return proto === 'https';
  return new URL(request.url).protocol === 'https:';
}

export function sessionCookie(request: Request, token: string, expiresAt: Date) {
  const parts = [
    `${SESSION_COOKIE}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Expires=${expiresAt.toUTCString()}`,
  ];
  if (isSecureRequest(request)) parts.push('Secure');
  return parts.join('; ');
}

export function clearSessionCookie(request: Request) {
  const parts = [`${SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (isSecureRequest(request)) parts.push('Secure');
  return parts.join('; ');
}
