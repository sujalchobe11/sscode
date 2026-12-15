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

// The console keeps its records in this browser (the site is a static export with
// no server or database). Every console page reads the signed-in session itself.
export default function ConsoleLayout({ children }: { children: ReactNode }) {
  return <ConsoleGate>{children}</ConsoleGate>;
}
