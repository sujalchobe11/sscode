'use client';
// Browser-side data layer for the studio console.
// The site deploys as a static export on Cloudflare Pages (no server or database),
// so the console keeps its records in this browser's local storage. Validation,
// messages, activity logging and sample records mirror the studio console API so
// every control behaves the same as the server build.
import { useSyncExternalStore } from 'react';
import {
  ago,
  istDateTime,
  istDay,
  type ActivityView,
  type InquiryView,
  type MemberView,
  type PaymentView,
} from '@/lib/admin/format';
import {
  isStage,
  paymentStatuses,
  reference,
  stageLabel,
  type InquiryKind,
  type PaymentStatus,
} from '@/lib/pipeline';

const STORE_KEY = 'ssc-console-store';
const SESSION_KEY = 'ssc-console-session';
const SESSION_DAYS = 7;
const PBKDF2_ITERATIONS = 210_000;

type AdminRow = {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  lastLoginAt: string | null;
};

type SessionRow = {
  // SHA-256 of the random session token; the raw token stays on this device.
  id: string;
  adminId: number;
  userAgent: string;
  createdAt: string;
  expiresAt: string;
};

type PaymentRow = {
  id: string;
  product: string;
  mode: string;
  amountPaise: number;
  mobile: string;
  utr: string;
  status: PaymentStatus;
  note: string;
  source: string;
  sample: boolean;
  createdAt: string;
  reviewedAt: string | null;
  reviewedBy: number | null;
};

type InquiryRow = {
  id: number;
  kind: InquiryKind;
  topic: string;
  name: string;
  email: string;
  extra: string;
  details: string;
  stage: string;
  note: string;
  source: string;
  sample: boolean;
  createdAt: string;
  updatedAt: string;
};

type ActivityRow = {
  id: number;
  adminId: number | null;
  action: string;
  target: string;
  detail: string;
  createdAt: string;
};

type StoreState = {
  admins: AdminRow[];
  sessions: SessionRow[];
  payments: PaymentRow[];
  inquiries: InquiryRow[];
  activity: ActivityRow[];
  seq: { admin: number; inquiry: number; activity: number };
};

const emptyState = (): StoreState => ({
  admins: [],
  sessions: [],
  payments: [],
  inquiries: [],
  activity: [],
  seq: { admin: 0, inquiry: 0, activity: 0 },
});

let state: StoreState = emptyState();
let loaded = false;
let version = 0;
const listeners = new Set<() => void>();

function safeParse(raw: string | null): StoreState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    if (!parsed || typeof parsed !== 'object') return null;
    const base = emptyState();
    return {
      admins: Array.isArray(parsed.admins) ? parsed.admins : base.admins,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : base.sessions,
      payments: Array.isArray(parsed.payments) ? parsed.payments : base.payments,
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : base.inquiries,
      activity: Array.isArray(parsed.activity) ? parsed.activity : base.activity,
      seq: {
        admin: Number(parsed.seq?.admin) || 0,
        inquiry: Number(parsed.seq?.inquiry) || 0,
        activity: Number(parsed.seq?.activity) || 0,
      },
    };
  } catch {
    return null;
  }
}

function readStorage() {
  if (typeof window === 'undefined') return;
  try {
    state = safeParse(window.localStorage.getItem(STORE_KEY)) ?? emptyState();
  } catch {
    state = emptyState();
  }
}

function ensureLoaded() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  readStorage();
}

function persist() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full or blocked; the console keeps working in memory.
  }
}

function notify() {
  for (const listener of listeners) listener();
}

/** Saves the state, bumps the snapshot and wakes every subscribed component. */
function commit() {
  persist();
  version += 1;
  notify();
}

let storageHooked = false;

export function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window !== 'undefined' && !storageHooked) {
    storageHooked = true;
    window.addEventListener('storage', (event) => {
      if (event.key !== STORE_KEY && event.key !== SESSION_KEY) return;
      ensureLoaded();
      readStorage();
      version += 1;
      notify();
    });
  }
  return () => {
    listeners.delete(listener);
  };
}

/** Re-evaluates relative times and derived views without changing data. */
export function refreshConsole() {
  version += 1;
  notify();
}

const getVersion = () => {
  ensureLoaded();
  return version;
};
const serverVersion = () => -1;

// Derived reads are memoised per snapshot so components see stable references
// between console changes (their local copies reset only when data changes).
const derived = new Map<string, { at: number; value: unknown }>();
function memo<T>(key: string, make: () => T): T {
  ensureLoaded();
  const hit = derived.get(key);
  if (hit && hit.at === version) return hit.value as T;
  const value = make();
  derived.set(key, { at: version, value });
  if (derived.size > 64) derived.clear();
  return value;
}

/** Snapshot version: -1 before hydration, then bumps on every console change. */
export function useConsoleVersion() {
  return useSyncExternalStore(subscribe, getVersion, serverVersion);
}

// --- crypto -----------------------------------------------------------------

const encoder = new TextEncoder();

function b64(bytes: Uint8Array) {
  let text = '';
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text);
}

function unb64(text: string) {
  const binary = atob(text);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

function base64url(bytes: Uint8Array) {
  return b64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function hex(bytes: Uint8Array) {
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function randomBytes(length: number) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

function fallbackDerive(password: string, salt: Uint8Array) {
  // Only used when Web Crypto is unavailable (insecure contexts) so the gate still works.
  const out = new Uint8Array(32);
  let h = 2166136261;
  for (const byte of salt) h = Math.imul(h ^ byte, 16777619) >>> 0;
  for (let round = 0; round < 4096; round++) {
    for (let i = 0; i < password.length; i++) h = Math.imul(h ^ password.charCodeAt(i), 16777619) >>> 0;
    h = Math.imul(h ^ round, 16777619) >>> 0;
    out[round % 32] ^= h & 0xff;
  }
  return out;
}

async function derive(password: string, salt: Uint8Array, iterations: number) {
  const subtle = typeof crypto !== 'undefined' ? crypto.subtle : undefined;
  if (!subtle) return fallbackDerive(password, salt);
  const material = await subtle.importKey(
    'raw',
    encoder.encode(password.normalize('NFKC')),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const saltBytes = new Uint8Array(salt);
  const bits = await subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: saltBytes, iterations },
    material,
    256,
  );
  return new Uint8Array(bits);
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${b64(salt)}$${b64(key)}`;
}

export async function verifyPassword(password: string, stored: string | null | undefined) {
  if (!stored) return false;
  const [scheme, cost, salt, hash] = stored.split('$');
  const iterations = Number(cost);
  if (scheme !== 'pbkdf2' || !salt || !hash || !Number.isInteger(iterations) || iterations < 1) return false;
  const expected = unb64(hash);
  const key = await derive(password, unb64(salt), iterations);
  return expected.length === key.length && expected.every((byte, i) => byte === key[i]);
}

async function digestToken(token: string) {
  const subtle = typeof crypto !== 'undefined' ? crypto.subtle : undefined;
  if (!subtle) return hex(fallbackDerive(token, new Uint8Array(16)));
  const digest = await subtle.digest('SHA-256', encoder.encode(token));
  return hex(new Uint8Array(digest));
}

// --- dates ------------------------------------------------------------------

const IST = 5.5 * 3600_000;
const DAY = 864e5;
const iso = (ms: number) => new Date(ms).toISOString();

/** Start of the IST calendar month containing `ms`, as a UTC millisecond stamp. */
function istMonthStart(ms: number) {
  const d = new Date(ms + IST);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) - IST;
}

/** Monday 00:00 IST of the week containing `ms`. */
function istWeekStart(ms: number) {
  const d = new Date(ms + IST);
  const day = (d.getUTCDay() + 6) % 7;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day) - IST;
}

// --- sessions ---------------------------------------------------------------

export type ConsoleAdmin = { id: number; name: string; email: string; sessionId: string };

function readSessionToken(): { token: string; id: string } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as { token?: unknown; id?: unknown };
    if (typeof value.token !== 'string' || typeof value.id !== 'string') return null;
    return { token: value.token, id: value.id };
  } catch {
    return null;
  }
}

export function currentAdmin(): ConsoleAdmin | null {
  ensureLoaded();
  const saved = readSessionToken();
  if (!saved) return null;
  const session = state.sessions.find((row) => row.id === saved.id);
  if (!session || Date.parse(session.expiresAt) <= Date.now()) return null;
  const admin = state.admins.find((row) => row.id === session.adminId);
  if (!admin) return null;
  return { id: admin.id, name: admin.name, email: admin.email, sessionId: session.id };
}

export function adminCount() {
  ensureLoaded();
  return state.admins.length;
}

async function startSession(adminId: number) {
  const token = base64url(randomBytes(32));
  const id = await digestToken(token);
  const now = Date.now();
  state.sessions = state.sessions.filter((row) => Date.parse(row.expiresAt) > now);
  state.sessions.push({
    id,
    adminId,
    createdAt: iso(now),
    expiresAt: iso(now + SESSION_DAYS * DAY),
    userAgent: (typeof navigator !== 'undefined' ? navigator.userAgent : '').slice(0, 180),
  });
  const admin = state.admins.find((row) => row.id === adminId);
  if (admin) admin.lastLoginAt = iso(now);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify({ token, id }));
    } catch {
      // The session works for this page load even if storage is unavailable.
    }
  }
}

function endSession() {
  const saved = readSessionToken();
  if (saved) state.sessions = state.sessions.filter((row) => row.id !== saved.id);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // Nothing to clear.
    }
  }
}

// --- views and reads --------------------------------------------------------

function paymentView(p: PaymentRow, now: number): PaymentView {
  return {
    id: p.id,
    product: p.product,
    mode: p.mode,
    paise: p.amountPaise,
    mobile: p.mobile,
    utr: p.utr,
    status: p.status,
    note: p.note,
    source: p.source,
    sample: p.sample,
    createdAt: p.createdAt,
    reviewedAt: p.reviewedAt,
    age: ago(p.createdAt, now),
  };
}

function inquiryView(i: InquiryRow, now: number): InquiryView {
  return {
    id: i.id,
    ref: reference(i.id),
    kind: i.kind,
    topic: i.topic,
    name: i.name,
    email: i.email,
    extra: i.extra,
    details: i.details,
    stage: i.stage,
    note: i.note,
    source: i.source,
    sample: i.sample,
    createdAt: i.createdAt,
    age: ago(i.createdAt, now),
  };
}

const sum = (rows: { amountPaise: number }[]) => rows.reduce((total, row) => total + row.amountPaise, 0);

export function sidebarCounts() {
  return memo('counts', () => ({
    pending: state.payments.filter((p) => p.status === 'pending').length,
    briefs: state.inquiries.filter((i) => i.kind === 'brief' && i.stage === 'new').length,
    applications: state.inquiries.filter((i) => i.kind === 'application' && i.stage === 'new').length,
  }));
}

export function overview() {
  return memo('overview', computeOverview);
}

function computeOverview() {
  const now = Date.now();
  const monthStart = istMonthStart(now);
  const prevStart = istMonthStart(monthStart - 1);
  const weekAgo = now - 7 * DAY;
  const pending = state.payments.filter((p) => p.status === 'pending');
  const verified = state.payments.filter((p) => p.status === 'verified');
  const reviewedAt = (p: PaymentRow) => (p.reviewedAt ? Date.parse(p.reviewedAt) : 0);
  const month = verified.filter((p) => reviewedAt(p) >= monthStart);
  const prev = verified.filter((p) => reviewedAt(p) >= prevStart && reviewedAt(p) < monthStart);
  const briefs = state.inquiries.filter((i) => i.kind === 'brief');
  const applications = state.inquiries.filter((i) => i.kind === 'application');
  const stageCounts: Record<string, number> = {};
  for (const brief of briefs) stageCounts[brief.stage] = (stageCounts[brief.stage] ?? 0) + 1;
  const weekStart = istWeekStart(now);
  const weeks = Array.from({ length: 8 }, (_, index) => {
    const start = weekStart - (7 - index) * 7 * DAY;
    const end = start + 7 * DAY;
    const rows = verified.filter((p) => reviewedAt(p) >= start && reviewedAt(p) < end);
    return { label: istDay(new Date(start)), paise: sum(rows), n: rows.length };
  });
  const queue = pending
    .slice()
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
    .slice(0, 5)
    .map((p) => paymentView(p, now));
  const activity: ActivityView[] = state.activity
    .slice()
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt) || b.id - a.id)
    .slice(0, 10)
    .map((row) => ({
      id: row.id,
      action: row.action,
      target: row.target,
      detail: row.detail,
      admin: state.admins.find((admin) => admin.id === row.adminId)?.name ?? null,
      age: ago(row.createdAt, now),
    }));
  return {
    pendingCount: pending.length,
    pendingPaise: sum(pending),
    monthPaise: sum(month),
    monthCount: month.length,
    prevPaise: sum(prev),
    briefsWeek: briefs.filter((i) => Date.parse(i.createdAt) > weekAgo).length,
    appsWeek: applications.filter((i) => Date.parse(i.createdAt) > weekAgo).length,
    won: briefs.filter((i) => i.stage === 'won').length,
    lost: briefs.filter((i) => i.stage === 'lost').length,
    records: state.payments.length + state.inquiries.length,
    sampleRecords: state.payments.filter((p) => p.sample).length + state.inquiries.filter((i) => i.sample).length,
    weeks,
    stages: stageCounts,
    queue,
    activity,
  };
}

export function listPayments(status: string, q: string, limit = 300) {
  return memo(`payments:${status}:${q}:${limit}`, () => computePayments(status, q, limit));
}

function computePayments(status: string, q: string, limit: number) {
  const now = Date.now();
  const needle = q.toLowerCase();
  return state.payments
    .filter((p) => status === 'all' || p.status === status)
    .filter(
      (p) => !needle || `${p.id} ${p.mobile} ${p.utr} ${p.product}`.toLowerCase().includes(needle),
    )
    .slice()
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, limit)
    .map((p) => paymentView(p, now));
}

export function paymentTally() {
  return memo('tally', () => {
    const tally = { pending: 0, verified: 0, rejected: 0, all: 0 };
    for (const p of state.payments) {
      if (p.status === 'pending' || p.status === 'verified' || p.status === 'rejected') tally[p.status] += 1;
      tally.all += 1;
    }
    return tally;
  });
}

export function listInquiries(kind: InquiryKind) {
  return memo(`inquiries:${kind}`, () => {
    const now = Date.now();
    return state.inquiries
      .filter((i) => i.kind === kind)
      .slice()
      .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
      .slice(0, 500)
      .map((i) => inquiryView(i, now));
  });
}

const sampleCount = () =>
  state.payments.filter((p) => p.sample).length + state.inquiries.filter((i) => i.sample).length;

export function team(adminId: number) {
  return memo(`team:${adminId}`, () => computeTeam(adminId));
}

function computeTeam(adminId: number) {
  const now = Date.now();
  const members: MemberView[] = state.admins
    .slice()
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
    .map((m) => ({
      id: m.id,
      name: m.name,
      email: m.email,
      since: istDay(m.createdAt),
      lastSeen: m.lastLoginAt ? ago(m.lastLoginAt, now) : 'Never signed in',
    }));
  const sessions = state.sessions.filter(
    (s) => s.adminId === adminId && Date.parse(s.expiresAt) > now,
  ).length;
  return { members, sessions, sample: sampleCount() };
}

// --- activity ---------------------------------------------------------------

function logActivity(adminId: number | null, action: string, target = '', detail = '') {
  state.seq.activity += 1;
  state.activity.push({
    id: state.seq.activity,
    adminId,
    action,
    target: target.slice(0, 160),
    detail: detail.slice(0, 300),
    createdAt: iso(Date.now()),
  });
}

// --- sample records ---------------------------------------------------------

// Sample records are flagged `sample` so they can be removed without touching real data.
const paymentSeed: [
  string,
  string,
  number,
  'pending' | 'verified' | 'rejected',
  number,
  string,
  string,
  string,
][] = [
  [
    'Web Development / Standard',
    'Full Plan Payment',
    24999,
    'verified',
    47,
    '9822014471',
    '418203339921',
    'Matched to the HDFC statement.',
  ],
  ['App Development / Basic', 'Full Plan Payment', 9999, 'verified', 40, '9890321187', '512094473382', ''],
  [
    'Custom project',
    'Custom Advance Deposit',
    10000,
    'verified',
    33,
    '9767402215',
    '',
    'Advance for the dealer portal.',
  ],
  ['Web Development / Basic', 'Full Plan Payment', 9999, 'verified', 26, '9403318842', '603318820417', ''],
  ['Custom project', 'Custom Advance Deposit', 5000, 'verified', 19, '9960114378', '731102938845', ''],
  [
    'App Development / Standard',
    'Full Plan Payment',
    24999,
    'verified',
    12,
    '9158823390',
    '845520193376',
    '',
  ],
  [
    'Web Development / Standard',
    'Full Plan Payment',
    24999,
    'verified',
    5,
    '7020418863',
    '902281174456',
    'Final payment before launch.',
  ],
  ['Custom project', 'Custom Advance Deposit', 2500, 'verified', 2, '8806221974', '', ''],
  ['App Development / Premium', 'Full Plan Payment', 35000, 'pending', 2.4, '9637720518', '118839204471', ''],
  ['Custom project', 'Custom Advance Deposit', 2500, 'pending', 1.1, '9325516407', '', ''],
  ['Web Development / Basic', 'Full Plan Payment', 9999, 'pending', 0.2, '8459023361', '227784019953', ''],
  [
    'Custom project',
    'Custom Advance Deposit',
    1000,
    'rejected',
    9,
    '7387110294',
    '334019827765',
    'UTR did not match any credit. Asked the customer for a screenshot.',
  ],
];

const inquirySeed: [InquiryKind, string, string, string, string, string, string, number][] = [
  [
    'brief',
    'Aarav Deshmukh',
    'aarav@deshmukhtextiles.example',
    'E-commerce',
    '₹30,000 – ₹75,000',
    'An online catalogue for our saree collection with UPI checkout and WhatsApp order updates.',
    'new',
    0.3,
  ],
  [
    'brief',
    'Meera Kulkarni',
    'meera@kulkarnidental.example',
    'Web development',
    '₹15,000 – ₹30,000',
    'A clinic website with appointment requests, timings and Google Maps directions.',
    'new',
    1.6,
  ],
  [
    'brief',
    'Rohan Jadhav',
    'rohan@walujprecision.example',
    'Custom software',
    'Over ₹75,000',
    'Job-card tracking for our machining floor that supervisors can update from shop tablets.',
    'contacted',
    3,
  ],
  [
    'brief',
    'Sana Shaikh',
    'sana@chaiandco.example',
    'Mobile app development',
    '₹30,000 – ₹75,000',
    'A loyalty app for three café outlets with points, offers and push notifications.',
    'proposal',
    6,
  ],
  [
    'brief',
    'Vikram Pawar',
    'vikram@pawarlogistics.example',
    'Business automation',
    '₹15,000 – ₹30,000',
    'Send delivery confirmations automatically when a driver closes a trip.',
    'proposal',
    9,
  ],
  [
    'brief',
    'Isha Joshi',
    'isha@joshiarchitects.example',
    'Web development',
    '₹15,000 – ₹30,000',
    'A portfolio site with project galleries and an enquiry form for new clients.',
    'won',
    15,
  ],
  [
    'brief',
    'Kabir Mehta',
    'kabir@mehtaagro.example',
    'AI development',
    'Over ₹75,000',
    'An assistant that answers dealer questions from our product manuals and price lists.',
    'won',
    22,
  ],
  [
    'brief',
    'Neha Gaikwad',
    'neha@gaikwadevents.example',
    'Web development',
    'Under ₹15,000',
    'A single page listing our wedding event packages.',
    'lost',
    18,
  ],
  [
    'application',
    'Pranav Shinde',
    'pranav.shinde@mail.example',
    'Software Developer Intern',
    'https://portfolio.example/pranav',
    'Built a Flutter attendance app for my college. Available 25 hours a week.',
    'new',
    0.8,
  ],
  [
    'application',
    'Ananya Rao',
    'ananya.rao@mail.example',
    'UI/UX Designer',
    'https://ananya.example',
    'Figma case studies for two local brands. Looking for a remote internship.',
    'reviewing',
    4,
  ],
  [
    'application',
    'Yash Bhosale',
    'yash.bhosale@mail.example',
    'Freelance Web/App Developer',
    'https://yash.example',
    'React and Firebase projects delivered for three small businesses.',
    'interview',
    7,
  ],
  [
    'application',
    'Riya Kale',
    'riya.kale@mail.example',
    'Content Creator',
    '',
    'I run a tech reels page with 12k followers and edit in CapCut and Premiere.',
    'offer',
    11,
  ],
  [
    'application',
    'Omkar Wagh',
    'omkar.wagh@mail.example',
    'Software Developer Intern',
    '',
    'Learning JavaScript and have built two static websites.',
    'declined',
    16,
  ],
];

export function clearSample(adminId?: number) {
  ensureLoaded();
  const gonePayments = state.payments.filter((p) => p.sample);
  const goneInquiries = state.inquiries.filter((i) => i.sample);
  state.payments = state.payments.filter((p) => !p.sample);
  state.inquiries = state.inquiries.filter((i) => !i.sample);
  const removed = gonePayments.length + goneInquiries.length;
  if (adminId && removed)
    logActivity(
      adminId,
      'sample.cleared',
      'Sample data',
      `${gonePayments.length} payments and ${goneInquiries.length} briefs or applications removed`,
    );
  commit();
  return removed;
}

export function loadSample(adminId: number) {
  clearSample();
  const now = Date.now();
  const year = new Date().getFullYear();
  const at = (days: number) => iso(now - days * DAY);
  for (const [product, mode, amount, status, days, mobile, utr, note] of paymentSeed) {
    state.payments.push({
      id: `SSC-${year}-${hex(randomBytes(5)).toUpperCase()}`,
      product,
      mode,
      amountPaise: amount * 100,
      mobile,
      utr,
      status,
      note,
      source: 'sample',
      sample: true,
      createdAt: at(days),
      reviewedAt: status === 'pending' ? null : at(Math.max(0.05, days - 0.6)),
      reviewedBy: status === 'pending' ? null : adminId,
    });
  }
  for (const [kind, name, email, topic, extra, details, stage, days] of inquirySeed) {
    state.seq.inquiry += 1;
    state.inquiries.push({
      id: state.seq.inquiry,
      kind,
      topic,
      name,
      email,
      extra,
      details,
      stage,
      note: '',
      source: 'sample',
      sample: true,
      createdAt: at(days),
      updatedAt: at(Math.max(0.05, days - 0.4)),
    });
  }
  logActivity(
    adminId,
    'sample.loaded',
    'Sample data',
    `${paymentSeed.length} payments and ${inquirySeed.length} briefs or applications`,
  );
  commit();
  return paymentSeed.length + inquirySeed.length;
}

// --- validation helpers -----------------------------------------------------

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Trimmed string up to `max` characters: '' when absent, null when too long. */
function field(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return '';
  const text = value.trim();
  return text.length > max ? null : text;
}

const buckets = new Map<string, number[]>();

function recent(key: string, windowMs: number) {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length) buckets.set(key, hits);
  else buckets.delete(key);
  return hits;
}

/** Records a hit. Returns false once the key has used its allowance in the window. */
function allow(key: string, max: number, windowMs: number) {
  const hits = recent(key, windowMs);
  if (hits.length >= max) return false;
  buckets.set(key, [...hits, Date.now()]);
  return true;
}
const blocked = (key: string, max: number, windowMs: number) => recent(key, windowMs).length >= max;
const strike = (key: string) => {
  buckets.set(key, [...(buckets.get(key) ?? []), Date.now()]);
};
const forgive = (key: string) => {
  buckets.delete(key);
};

export class ConsoleRequestError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ConsoleRequestError';
    this.status = status;
  }
}

const fail = (message: string, status: number) => new ConsoleRequestError(message, status);

// --- console requests -------------------------------------------------------
// Mirrors the studio console API: the same validation, status codes and messages.

function requireAdmin() {
  const admin = currentAdmin();
  if (!admin) {
    // Bumps the snapshot so the shell swaps back to the sign-in screen.
    refreshConsole();
    throw fail('Your session has ended. Sign in again.', 401);
  }
  return admin;
}

export async function consoleApi<T = Record<string, unknown>>(
  url: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  rawBody: unknown = {},
): Promise<T> {
  ensureLoaded();
  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;

  if (url === '/api/admin/auth' && method === 'POST') {
    const email = (field(body.email, 128) ?? '').toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const WINDOW = 15 * 60_000;

    if (body.intent === 'setup') {
      if (!allow('setup:local', 10, WINDOW))
        throw fail('Too many attempts. Wait a few minutes and try again.', 429);
      if (state.admins.length > 0)
        throw fail('The console is already set up. Sign in instead.', 409);
      const name = field(body.name, 60);
      if (!name || name.length < 2) throw fail('Enter your name.', 422);
      if (!emailPattern.test(email)) throw fail('Enter a valid email address.', 422);
      if (password.length < 10 || password.length > 200)
        throw fail('Use a password of at least 10 characters.', 422);
      const hash = await hashPassword(password);
      state.seq.admin += 1;
      const id = state.seq.admin;
      state.admins.push({
        id,
        name,
        email,
        passwordHash: hash,
        createdAt: iso(Date.now()),
        lastLoginAt: null,
      });
      await startSession(id);
      logActivity(id, 'console.setup', email, name);
      commit();
      return { ok: true } as T;
    }

    if (body.intent === 'login') {
      const byIp = 'login-ip:local';
      const byEmail = `login-email:${email}`;
      if (blocked(byIp, 25, WINDOW) || blocked(byEmail, 8, WINDOW))
        throw fail('Too many failed attempts. Wait 15 minutes and try again.', 429);
      const admin = emailPattern.test(email) ? state.admins.find((a) => a.email === email) : undefined;
      const ok = await verifyPassword(password.slice(0, 200), admin?.passwordHash);
      if (!admin || !ok) {
        strike(byIp);
        strike(byEmail);
        throw fail('Email or password is incorrect.', 401);
      }
      forgive(byEmail);
      await startSession(admin.id);
      logActivity(admin.id, 'console.signin', admin.email);
      commit();
      return { ok: true } as T;
    }

    throw fail('Unknown request.', 400);
  }

  if (url === '/api/admin/auth' && method === 'DELETE') {
    const admin = currentAdmin();
    endSession();
    if (admin) logActivity(admin.id, 'console.signout', admin.email);
    commit();
    return { ok: true } as T;
  }

  if (url === '/api/admin/records' && method === 'PATCH') {
    const admin = requireAdmin();

    if (body.type === 'payment') {
      const ids = Array.isArray(body.ids)
        ? [
            ...new Set(
              body.ids.filter((id): id is string => typeof id === 'string' && id.length > 0 && id.length <= 24),
            ),
          ].slice(0, 100)
        : [];
      if (!ids.length) throw fail('Choose at least one payment.', 422);
      const changes: Partial<PaymentRow> = {};
      let status: PaymentStatus | undefined;
      if (body.status !== undefined) {
        status = paymentStatuses.find(([s]) => s === body.status)?.[0];
        if (!status) throw fail('Unknown payment status.', 422);
        changes.status = status;
        changes.reviewedAt = status === 'pending' ? null : iso(Date.now());
        changes.reviewedBy = status === 'pending' ? null : admin.id;
      }
      if (body.note !== undefined) {
        const note = field(body.note, 1000);
        if (note === null) throw fail('Keep notes under 1,000 characters.', 422);
        changes.note = note;
      }
      if (!Object.keys(changes).length) throw fail('Nothing to change.', 422);
      const updated = state.payments.filter((p) => ids.includes(p.id));
      if (!updated.length) throw fail('Those payments no longer exist.', 404);
      for (const row of updated) Object.assign(row, changes);
      const list = updated.map((row) => row.id).join(', ');
      if (status) {
        const verbs = { pending: 'reopened', verified: 'verified', rejected: 'rejected' } as const;
        logActivity(
          admin.id,
          `payment.${status}`,
          list,
          `${updated.length} payment${updated.length === 1 ? '' : 's'} ${verbs[status]}`,
        );
      }
      if (changes.note !== undefined) logActivity(admin.id, 'payment.note', list, 'Internal note updated');
      commit();
      return { ok: true, count: updated.length } as T;
    }

    if (body.type === 'inquiry') {
      const id = Number(body.id);
      if (!Number.isInteger(id) || id <= 0) throw fail('Choose a card.', 422);
      const row = state.inquiries.find((i) => i.id === id);
      if (!row) throw fail('That card no longer exists.', 404);
      const kind = row.kind;
      const previousStage = row.stage;
      let stage: string | null = null;
      let note: string | null = null;
      if (body.stage !== undefined) {
        if (typeof body.stage !== 'string' || !isStage(kind, body.stage))
          throw fail('Unknown stage.', 422);
        stage = body.stage;
      }
      if (body.note !== undefined) {
        note = field(body.note, 2000);
        if (note === null) throw fail('Keep notes under 2,000 characters.', 422);
      }
      if (stage === null && note === null) throw fail('Nothing to change.', 422);
      if (stage !== null) row.stage = stage;
      if (note !== null) row.note = note;
      row.updatedAt = iso(Date.now());
      if (stage !== null && stage !== previousStage)
        logActivity(
          admin.id,
          `${kind}.moved`,
          reference(id),
          `${row.name}: ${stageLabel(kind, previousStage)} → ${stageLabel(kind, stage)}`,
        );
      if (note !== null) logActivity(admin.id, `${kind}.note`, reference(id), `Note on ${row.name}`);
      commit();
      return { ok: true } as T;
    }

    throw fail('Unknown record type.', 400);
  }

  if (url === '/api/admin/records' && method === 'DELETE') {
    const admin = requireAdmin();
    if (body.type === 'payment' && typeof body.id === 'string') {
      const gone = state.payments.find((p) => p.id === body.id);
      if (!gone) throw fail('That payment no longer exists.', 404);
      state.payments = state.payments.filter((p) => p.id !== body.id);
      logActivity(admin.id, 'payment.deleted', body.id);
      commit();
      return { ok: true } as T;
    }
    if (body.type === 'inquiry' && Number.isInteger(body.id)) {
      const id = body.id as number;
      const gone = state.inquiries.find((i) => i.id === id);
      if (!gone) throw fail('That card no longer exists.', 404);
      state.inquiries = state.inquiries.filter((i) => i.id !== id);
      logActivity(admin.id, `${gone.kind}.deleted`, reference(id), gone.name);
      commit();
      return { ok: true } as T;
    }
    throw fail('Choose a record to delete.', 400);
  }

  if (url === '/api/admin/team' && method === 'POST') {
    const admin = requireAdmin();

    if (body.intent === 'create') {
      const name = field(body.name, 60);
      const email = (field(body.email, 128) ?? '').toLowerCase();
      const password = typeof body.password === 'string' ? body.password : '';
      if (!name || name.length < 2) throw fail('Enter their name.', 422);
      if (!emailPattern.test(email)) throw fail('Enter a valid email address.', 422);
      if (password.length < 10 || password.length > 200)
        throw fail('Use a temporary password of at least 10 characters.', 422);
      if (state.admins.some((a) => a.email === email))
        throw fail('That email already has access.', 409);
      state.seq.admin += 1;
      state.admins.push({
        id: state.seq.admin,
        name,
        email,
        passwordHash: await hashPassword(password),
        createdAt: iso(Date.now()),
        lastLoginAt: null,
      });
      logActivity(admin.id, 'team.added', email, name);
      commit();
      return { ok: true } as T;
    }

    if (body.intent === 'password') {
      const current = typeof body.current === 'string' ? body.current : '';
      const next = typeof body.next === 'string' ? body.next : '';
      if (next.length < 10 || next.length > 200)
        throw fail('Use at least 10 characters for the new password.', 422);
      if (!allow(`password:${admin.id}`, 6, 15 * 60_000))
        throw fail('Too many attempts. Wait a few minutes and try again.', 429);
      const row = state.admins.find((a) => a.id === admin.id);
      if (!(await verifyPassword(current, row?.passwordHash)))
        throw fail('Your current password is incorrect.', 403);
      if (row) row.passwordHash = await hashPassword(next);
      // Keep this browser signed in; end every other session for safety.
      state.sessions = state.sessions.filter(
        (s) => s.adminId !== admin.id || s.id === admin.sessionId,
      );
      logActivity(admin.id, 'team.password', admin.email);
      commit();
      return { ok: true } as T;
    }

    if (body.intent === 'revoke') {
      const before = state.sessions.length;
      state.sessions = state.sessions.filter(
        (s) => s.adminId !== admin.id || s.id === admin.sessionId,
      );
      const count = before - state.sessions.length;
      logActivity(
        admin.id,
        'team.revoked',
        admin.email,
        `${count} other session${count === 1 ? '' : 's'} ended`,
      );
      commit();
      return { ok: true, count } as T;
    }

    throw fail('Unknown request.', 400);
  }

  if (url === '/api/admin/team' && method === 'DELETE') {
    const admin = requireAdmin();
    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) throw fail('Choose an administrator.', 422);
    if (id === admin.id)
      throw fail('You can’t remove your own access. Ask another administrator.', 409);
    if (state.admins.length <= 1)
      throw fail('The console needs at least one administrator.', 409);
    const gone = state.admins.find((a) => a.id === id);
    if (!gone) throw fail('That administrator no longer exists.', 404);
    state.admins = state.admins.filter((a) => a.id !== id);
    state.sessions = state.sessions.filter((s) => s.adminId !== id);
    logActivity(admin.id, 'team.removed', gone.email);
    commit();
    return { ok: true } as T;
  }

  if (url === '/api/admin/sample' && method === 'POST') {
    const admin = requireAdmin();
    const total = loadSample(admin.id);
    return { ok: true, message: `Loaded ${total} sample records. Clear them any time from Settings.` } as T;
  }

  if (url === '/api/admin/sample' && method === 'DELETE') {
    const admin = requireAdmin();
    const removed = clearSample(admin.id);
    return {
      ok: true,
      message: removed ? `Removed ${removed} sample records.` : 'There was no sample data to remove.',
    } as T;
  }

  throw fail('Unknown request.', 404);
}

// --- CSV export -------------------------------------------------------------

// Quotes cells and neutralises spreadsheet formulas (CSV injection).
function cell(value: unknown) {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function paymentsCsv(status: string) {
  const rows = listPayments(status, '', 10_000);
  const header = [
    'Order ID',
    'Status',
    'Amount (INR)',
    'Product',
    'Payment mode',
    'WhatsApp',
    'UTR',
    'Received',
    'Reviewed',
    'Note',
    'Sample',
  ];
  const lines = rows.map((p) =>
    [
      p.id,
      p.status,
      (p.paise / 100).toFixed(2),
      p.product,
      p.mode,
      `+91${p.mobile}`,
      p.utr,
      istDateTime(p.createdAt),
      p.reviewedAt ? istDateTime(p.reviewedAt) : '',
      p.note,
      p.sample ? 'yes' : 'no',
    ]
      .map(cell)
      .join(','),
  );
  return `\uFEFF${[header.join(','), ...lines].join('\r\n')}\r\n`;
}

export function downloadPaymentsCsv(status: string) {
  const blob = new Blob([paymentsCsv(status)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ss-code-hub-payments-${status}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
