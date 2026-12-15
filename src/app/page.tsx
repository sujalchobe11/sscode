import type { Metadata } from 'next';
import HomeExperience from '@/homepage/HomeExperience';
import schema from '@/homepage/schema.json';
import { origin } from '@/lib/directory';

const title = 'SS Code Hub | Custom Web, Flutter & AI Engineering Studio — Chhatrapati Sambhajinagar';
const description =
  'Founder-led web engineering, Flutter mobile apps, AI systems, and automation studio in Chhatrapati Sambhajinagar, Maharashtra. Sub-second custom builds without WordPress bloat.';
const share =
  'Custom web platforms, Flutter apps, and AI systems engineered for sub-second speed and commercial scale.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: {
    canonical: `${origin}/`,
    languages: {
      'en-IN': `${origin}/`,
      'x-default': `${origin}/`,
    },
  },
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  openGraph: {
    type: 'website',
    siteName: 'SS Code Hub',
    locale: 'en_IN',
    title,
    description: share,
    url: `${origin}/`,
    images: [{ url: `${origin}/og.jpg`, width: 1200, height: 630, alt: 'SS Code Hub Engineering Studio' }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description: share,
    images: [`${origin}/og.jpg`],
  },
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <HomeExperience />
    </>
  );
}
