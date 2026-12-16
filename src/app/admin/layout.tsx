import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import ConsoleGate from './console-gate';
import './admin.css';

export const metadata: Metadata = {
  title: { default: 'Studio console', template: '%s · Studio console | SS Code Hub' },
  description:
    'SS Code Hub staff console for verifying payments and managing project briefs and applications.',
  robots: { index: false, follow: false },
  alternates: { canonical: '/admin' },
};

// The console is a static-export shell; its data comes from /api/admin/* (Cloudflare
// Pages Functions backed by Supabase). The gate checks the session cookie through the API.
export default function ConsoleLayout({ children }: { children: ReactNode }) {
  return <ConsoleGate>{children}</ConsoleGate>;
}
