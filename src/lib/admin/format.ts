// Display helpers shared by console server pages and client components.
// Every date uses India Standard Time, so the server and browser render identically.
const zone = 'Asia/Kolkata';

export type PaymentView = {
  id: string;
  product: string;
  mode: string;
  paise: number;
  mobile: string;
  utr: string;
  status: string;
  note: string;
  source: string;
  sample: boolean;
  createdAt: string;
  reviewedAt: string | null;
  age: string;
};
export type InquiryView = {
  id: number;
  ref: string;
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
  createdAt: string;
  age: string;
};
export type ActivityView = {
  id: number;
  action: string;
  target: string;
  detail: string;
  admin: string | null;
  age: string;
};
export type MemberView = { id: number; name: string; email: string; since: string; lastSeen: string };

export function rupees(paise: number, decimals = 0) {
  return `₹${(paise / 100).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function compactRupees(paise: number) {
  const value = paise / 100;
  const unit = (n: number, suffix: string) => `₹${n >= 100 ? Math.round(n) : Number(n.toFixed(1))}${suffix}`;
  if (value >= 1e7) return unit(value / 1e7, 'Cr');
  if (value >= 1e5) return unit(value / 1e5, 'L');
  if (value >= 1e3) return unit(value / 1e3, 'k');
  return `₹${Math.round(value)}`;
}

const dateTime = new Intl.DateTimeFormat('en-IN', {
  timeZone: zone,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
const dayMonth = new Intl.DateTimeFormat('en-IN', { timeZone: zone, day: 'numeric', month: 'short' });

export const istDateTime = (value: string | Date | null | undefined) =>
  value ? `${dateTime.format(new Date(value))} IST` : '—';
export const istDay = (value: string | Date) => dayMonth.format(new Date(value));

export function ago(value: string | Date | null | undefined, now: number) {
  if (!value) return '—';
  const seconds = Math.max(0, Math.round((now - new Date(value).getTime()) / 1000));
  if (seconds < 60) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return days < 30 ? `${days}d ago` : istDay(value);
}

export const formatMobile = (mobile: string) =>
  mobile.length === 10 ? `+91 ${mobile.slice(0, 5)} ${mobile.slice(5)}` : mobile;

/** Inclusive 18% GST split, matching the customer receipt. */
export function gstSplit(paise: number) {
  const base = Math.round(paise / 1.18);
  return { base, gst: paise - base };
}

export function greeting(date = new Date()) {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: zone }).format(date),
  );
  return hour < 5
    ? 'Working late'
    : hour < 12
      ? 'Good morning'
      : hour < 17
        ? 'Good afternoon'
        : 'Good evening';
}

const actions: Record<string, string> = {
  'payment.received': 'New payment receipt',
  'payment.verified': 'Payment verified',
  'payment.rejected': 'Payment rejected',
  'payment.pending': 'Payment reopened',
  'payment.note': 'Payment note saved',
  'payment.deleted': 'Payment deleted',
  'brief.received': 'New project brief',
  'brief.moved': 'Brief moved',
  'brief.note': 'Brief note saved',
  'brief.deleted': 'Brief deleted',
  'application.received': 'New application',
  'application.moved': 'Application moved',
  'application.note': 'Application note saved',
  'application.deleted': 'Application deleted',
  'console.setup': 'Console set up',
  'console.signin': 'Signed in',
  'console.signout': 'Signed out',
  'team.added': 'Administrator added',
  'team.removed': 'Administrator removed',
  'team.password': 'Password changed',
  'team.revoked': 'Other sessions signed out',
  'sample.loaded': 'Sample data loaded',
  'sample.cleared': 'Sample data cleared',
};
export const activityLabel = (action: string) => actions[action] ?? action.replace('.', ' ');

const sources: Record<string, string> = {
  checkout: 'Pay by UPI page',
  home: 'Homepage panel',
  web: 'Website form',
  sample: 'Sample data',
};
export const sourceLabel = (source: string) => sources[source] ?? source;
