'use client';
// Browser-side data layer for the studio console.
// Reads one snapshot from GET /api/admin/state (served by Cloudflare Pages
// Functions backed by Supabase) and sends every change to /api/admin/*.
// Validation, messages and activity logging live on the server; this module
// keeps the snapshot, derives filtered views and re-fetches after changes.
import { useSyncExternalStore } from 'react';
import type { InquiryView, PaymentView } from '@/lib/admin/format';
import type {
  ConsoleAdmin,
  ConsoleSnapshot,
  OverviewData,
  PaymentTally,
  SidebarCounts,
  TeamData,
} from '@/lib/admin/types';
import type { InquiryKind } from '@/lib/pipeline';

let snapshot: ConsoleSnapshot | null = null;
let version = 0;
let error: string | null = null;
let started = false;
let inFlight: Promise<void> | null = null;
let queued = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

// Derived reads are memoised per snapshot so components see stable references
// between console changes (their local copies reset only when data changes).
const derived = new Map<string, { at: number; value: unknown }>();
function memo<T>(key: string, make: () => T): T {
  const hit = derived.get(key);
  if (hit && hit.at === version) return hit.value as T;
  const value = make();
  derived.set(key, { at: version, value });
  if (derived.size > 64) derived.clear();
  return value;
}

async function load(): Promise<void> {
  if (inFlight) {
    queued = true;
    return inFlight;
  }
  inFlight = (async () => {
    try {
      const response = await fetch('/api/admin/state', {
        headers: { accept: 'application/json' },
        cache: 'no-store',
        credentials: 'same-origin',
      });
      if (!response.ok) {
        let message = `The console API answered ${response.status}.`;
        try {
          const payload = (await response.json()) as { error?: unknown };
          if (typeof payload?.error === 'string') message = payload.error;
        } catch {
          // Not JSON: keep the status message.
        }
        throw new Error(message);
      }
      const next = (await response.json()) as ConsoleSnapshot;
      snapshot = next;
      error = null;
      version += 1;
      emit();
    } catch (failure) {
      error = failure instanceof Error ? failure.message : 'The console API could not be reached.';
      version += 1;
      emit();
    } finally {
      inFlight = null;
      if (queued) {
        queued = false;
        void load();
      }
    }
  })();
  return inFlight;
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started) {
    started = true;
    void load();
  }
  return () => {
    listeners.delete(listener);
  };
}

/** Re-reads the console snapshot (used by polling, buttons and live mode). */
export function refreshConsole() {
  return load();
}

const getVersion = () => version;
const serverVersion = () => -1;

/** Snapshot version: -1 before hydration, then bumps on every console update. */
export function useConsoleVersion() {
  return useSyncExternalStore(subscribe, getVersion, serverVersion);
}

export class ConsoleRequestError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ConsoleRequestError';
    this.status = status;
  }
}

/** Console request. Throws the console's message on failure. */
export async function consoleApi<T = Record<string, unknown>>(
  url: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  body: unknown = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: method === 'GET' ? undefined : JSON.stringify(body ?? {}),
    });
  } catch {
    throw new ConsoleRequestError('The console API could not be reached. Check your connection.', 0);
  }

  let payload: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const message =
      payload && typeof payload === 'object' && typeof (payload as { error?: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : 'Something went wrong. Try again.';
    // A 401 swaps the gate back to the sign-in screen; sign-in/out reloads the snapshot.
    if (response.status === 401 || url === '/api/admin/auth') await refreshConsole();
    throw new ConsoleRequestError(message, response.status);
  }

  if (url === '/api/admin/auth') await refreshConsole();
  return (payload ?? {}) as T;
}

// --- snapshot reads ---------------------------------------------------------

/** True while no administrator exists yet, so the gate shows first-run setup. */
export function consoleSetup() {
  return snapshot?.setup ?? false;
}

/** Snapshot for the gate: loading, an error, or the latest snapshot. */
export function consoleStatus(): {
  phase: 'loading' | 'error' | 'ready';
  message?: string;
  snapshot?: ConsoleSnapshot;
} {
  if (snapshot) return { phase: 'ready', snapshot };
  if (error) return { phase: 'error', message: error };
  return { phase: 'loading' };
}

export function currentAdmin(): ConsoleAdmin | null {
  return snapshot?.admin ?? null;
}

export function sidebarCounts(): SidebarCounts {
  return memo('counts', () => snapshot?.counts ?? { pending: 0, briefs: 0, applications: 0 });
}

export function overview(): OverviewData | null {
  return memo('overview', () => snapshot?.overview ?? null);
}

export function listPayments(status: string, q: string, limit = 300): PaymentView[] {
  return memo(`payments:${status}:${q}:${limit}`, () => {
    const needle = q.trim().toLowerCase();
    const rows = (snapshot?.payments ?? []).filter(
      (p) =>
        (status === 'all' || p.status === status) &&
        (!needle || `${p.id} ${p.mobile} ${p.utr} ${p.product}`.toLowerCase().includes(needle)),
    );
    return rows.slice(0, limit);
  });
}

export function paymentTally(): PaymentTally {
  return memo('tally', () => snapshot?.tally ?? { pending: 0, verified: 0, rejected: 0, all: 0 });
}

export function listInquiries(kind: InquiryKind): InquiryView[] {
  return memo(`inquiries:${kind}`, () => (snapshot?.inquiries ?? []).filter((i) => i.kind === kind));
}

export function team(): TeamData | null {
  return memo('team', () => snapshot?.team ?? null);
}
