import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { origin } from '@/lib/directory';

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: { default: 'SS Code Hub', template: '%s | SS Code Hub' },
  description: 'Custom web, mobile and AI engineering from Chhatrapati Sambhajinagar, Maharashtra.',
  icons: { icon: '/symbol.svg', apple: '/apple-touch-icon.png' },
  manifest: '/site.webmanifest',
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || undefined,
  },
};
export const viewport: Viewport = { themeColor: '#fafaf8', colorScheme: 'light' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        {['instrument-sans', 'geist', 'jetbrains-mono'].map((name) => (
          <link
            key={name}
            rel="preload"
            as="font"
            type="font/woff2"
            href={`/type/${name}.woff2`}
            crossOrigin="anonymous"
          />
        ))}
      </head>
      <body id="top">{children}</body>
    </html>
  );
}
