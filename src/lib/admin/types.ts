// Shapes shared by the console API (Cloudflare Pages Functions) and the
// browser console. Safe to import from either side.
import type { ActivityView, InquiryView, MemberView, PaymentView } from './format';

export type ConsoleAdmin = { id: number; name: string; email: string };

export type SidebarCounts = { pending: number; briefs: number; applications: number };

export type PaymentTally = { pending: number; verified: number; rejected: number; all: number };

export type OverviewData = {
  pendingCount: number;
  pendingPaise: number;
  monthPaise: number;
  monthCount: number;
  prevPaise: number;
  briefsWeek: number;
  appsWeek: number;
  won: number;
  lost: number;
  records: number;
  sampleRecords: number;
  weeks: { label: string; paise: number; n: number }[];
  stages: Record<string, number>;
  queue: PaymentView[];
  activity: ActivityView[];
};

export type TeamData = { members: MemberView[]; sessions: number; sample: number };

/** One consistent read of the whole console, served by GET /api/admin/state. */
export type ConsoleSnapshot = {
  /** False when SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not bound. */
  configured: boolean;
  /** True while no administrator exists yet, so the gate shows first-run setup. */
  setup: boolean;
  /** True when the deployment asks first-run setup for ADMIN_SETUP_TOKEN. */
  tokenRequired: boolean;
  admin: ConsoleAdmin | null;
  counts: SidebarCounts;
  tally: PaymentTally;
  overview: OverviewData | null;
  payments: PaymentView[];
  inquiries: InquiryView[];
  team: TeamData | null;
};
