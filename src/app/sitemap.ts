import type { MetadataRoute } from 'next';
import { allPaths, noIndex, origin } from '@/lib/directory';

export const dynamic = 'force-static';

const HIGH_PRIORITY = new Set([
  '/web-development-chhatrapati-sambhajinagar',
  '/web-development',
  '/mobile-app-development',
  '/ai-development',
  '/services',
  '/showcase',
  '/plans',
]);

const MEDIUM_PRIORITY = new Set([
  '/about',
  '/studio',
  '/explore',
  '/ecommerce-development',
  '/custom-software-development',
  '/business-automation',
  '/projects/alpha-ai',
  '/projects/dbatu-sgpa-calculator',
  '/projects/obsi-ai',
  '/contact',
]);

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: `${origin}/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    ...allPaths
      .filter((path) => !noIndex.includes(path))
      .map((path) => ({
        url: `${origin}${path}`,
        lastModified,
        changeFrequency: HIGH_PRIORITY.has(path) ? ('weekly' as const) : ('monthly' as const),
        priority: HIGH_PRIORITY.has(path) ? 0.9 : MEDIUM_PRIORITY.has(path) ? 0.8 : 0.6,
      })),
  ];
}
