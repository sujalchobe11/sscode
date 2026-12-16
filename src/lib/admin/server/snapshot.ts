// Converts the single `console_snapshot` SQL result into the ConsoleSnapshot
// shape the browser console consumes. Server-only (Cloudflare Pages Functions).
import { ago, istDay, type ActivityView, type InquiryView, type MemberView, type PaymentView } from '@/lib/admin/format';
import { reference } from '@/lib/pipeline';
import type {
  ConsoleAdmin,
  ConsoleSnapshot,
  OverviewData,
  PaymentTally,
  SidebarCounts,
  TeamData,
} from '@/lib/admin/types';

type RawPayment = {
  id: string;
  product: string;
  mode: string;
  amount_paise: number;
  mobile: string;
  utr: string;
  status: string;
  note: string;
  source: string;
  sample: boolean;
  created_at: string;
  reviewed_at: string | null;
};

type RawInquiry = {
  id: number;
  kind: string;
  topic: string;
  name: string;
  email: string;
  extra: string;
  details: string;
  stage: string;
  note: string;
  source: string;
  sample: boolean;
  created_at: string;
  updated_at: string;
};

type RawMember = {
  id: number;
  name: string;
  email: string;
  created_at: string;
  last_login_at: string | null;
};

type RawActivity = {
  id: number;
  action: string;
  target: string;
  detail: string;
  created_at: string;
  admin: string | null;
};

export type RawSnapshot = {
  setup?: boolean;
  admin?: { id: number; name: string; email: string; session_id?: string } | null;
  counts?: SidebarCounts;
  tally?: PaymentTally;
  overview?: {
    pending_count?: number;
    pending_paise?: number;
    month_paise?: number;
    month_count?: number;
    prev_paise?: number;
    briefs_week?: number;
    apps_week?: number;
    won?: number;
    lost?: number;
    records?: number;
    sample_records?: number;
    weeks?: { week: string; paise: number; n: number }[];
    stages?: Record<string, number>;
    queue?: RawPayment[];
    activity?: RawActivity[];
  };
  payments?: RawPayment[];
  inquiries?: RawInquiry[];
  team?: {
    members?: RawMember[];
    sessions?: number;
    sample?: number;
  };
};

const n = (value: unknown) => Number(value ?? 0) || 0;

export function toPaymentView(p: RawPayment, now: number): PaymentView {
  return {
    id: p.id,
    product: p.product,
    mode: p.mode,
    paise: n(p.amount_paise),
    mobile: p.mobile,
    utr: p.utr ?? '',
    status: p.status,
    note: p.note ?? '',
    source: p.source,
    sample: Boolean(p.sample),
    createdAt: p.created_at,
    reviewedAt: p.reviewed_at ?? null,
    age: ago(p.created_at, now),
  };
}

export function toInquiryView(i: RawInquiry, now: number): InquiryView {
  return {
    id: i.id,
    ref: reference(i.id),
    kind: i.kind,
    topic: i.topic,
    name: i.name,
    email: i.email,
    extra: i.extra ?? '',
    details: i.details,
    stage: i.stage,
    note: i.note ?? '',
    source: i.source,
    sample: Boolean(i.sample),
    createdAt: i.created_at,
    age: ago(i.created_at, now),
  };
}

export function emptyCounts(): SidebarCounts {
  return { pending: 0, briefs: 0, applications: 0 };
}

export function emptyTally(): PaymentTally {
  return { pending: 0, verified: 0, rejected: 0, all: 0 };
}

/** Signed-out snapshot: only reports whether first-run setup is open. */
export function signedOutSnapshot(setup: boolean, tokenRequired = false): ConsoleSnapshot {
  return {
    configured: true,
    setup,
    tokenRequired,
    admin: null,
    counts: emptyCounts(),
    tally: emptyTally(),
    overview: null,
    payments: [],
    inquiries: [],
    team: null,
  };
}

/** Snapshot when the deployment has not been wired to Supabase yet. */
export function unconfiguredSnapshot(): ConsoleSnapshot {
  return { ...signedOutSnapshot(false), configured: false };
}


export function buildSnapshot(raw: RawSnapshot, tokenRequired: boolean, now = Date.now()): ConsoleSnapshot {
  if (!raw.admin) return signedOutSnapshot(Boolean(raw.setup), tokenRequired);
  const admin: ConsoleAdmin = { id: raw.admin.id, name: raw.admin.name, email: raw.admin.email };
  const o = raw.overview ?? {};
  const overview: OverviewData = {
    pendingCount: n(o.pending_count),
    pendingPaise: n(o.pending_paise),
    monthPaise: n(o.month_paise),
    monthCount: n(o.month_count),
    prevPaise: n(o.prev_paise),
    briefsWeek: n(o.briefs_week),
    appsWeek: n(o.apps_week),
    won: n(o.won),
    lost: n(o.lost),
    records: n(o.records),
    sampleRecords: n(o.sample_records),
    weeks: (o.weeks ?? []).map((w) => ({
      label: istDay(`${w.week}T00:00:00+05:30`),
      paise: n(w.paise),
      n: n(w.n),
    })),
    stages: o.stages ?? {},
    queue: (o.queue ?? []).map((p) => toPaymentView(p, now)),
    activity: (o.activity ?? []).map(
      (a): ActivityView => ({
        id: a.id,
        action: a.action,
        target: a.target ?? '',
        detail: a.detail ?? '',
        admin: a.admin ?? null,
        age: ago(a.created_at, now),
      }),
    ),
  };
  const teamRaw = raw.team ?? {};
  const team: TeamData = {
    members: (teamRaw.members ?? []).map(
      (m): MemberView => ({
        id: m.id,
        name: m.name,
        email: m.email,
        since: istDay(m.created_at),
        lastSeen: m.last_login_at ? ago(m.last_login_at, now) : 'Never signed in',
      }),
    ),
    sessions: n(teamRaw.sessions),
    sample: n(teamRaw.sample),
  };
  return {
    configured: true,
    setup: false,
    tokenRequired,
    admin,
    counts: raw.counts ?? emptyCounts(),
    tally: raw.tally ?? emptyTally(),
    overview,
    payments: (raw.payments ?? []).map((p) => toPaymentView(p, now)),
    inquiries: (raw.inquiries ?? []).map((i) => toInquiryView(i, now)),
    team,
  };
}
