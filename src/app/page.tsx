import type { Metadata } from 'next';
import HomeExperience from '@/homepage/HomeExperience';
import schema from '@/homepage/schema.json';

const title = 'SS Code Hub | Web, Flutter & AI Engineering Studio';
const description =
  'SS Code Hub builds custom web platforms, Flutter apps and AI systems in Chhatrapati Sambhajinagar. Work directly with founders Swapnil Shinde and Rushikesh Gavhane.';
const share =
  'Custom platforms engineered for sub-second speed and commercial scale. Real client work from Chhatrapati Sambhajinagar, India.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: 'https://sscodehub.in' },
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  openGraph: {
    type: 'website',
    siteName: 'SS Code Hub',
    locale: 'en_IN',
    title,
    description: share,
    url: 'https://sscodehub.in',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'SS Code Hub' }],
  },
  twitter: { card: 'summary_large_image', title, description: share, images: ['/og.jpg'] },
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <HomeExperience />
    </>
  );
}
