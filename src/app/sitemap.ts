import type { MetadataRoute } from 'next';
import { allPaths, noIndex, origin } from '@/lib/directory';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${origin}/`, priority: 1, changeFrequency: 'monthly' },
    ...allPaths
      .filter((path) => !noIndex.includes(path))
      .map((path) => ({
        url: origin + path,
        priority: ['/explore', '/about', '/services', '/showcase'].includes(path) ? 0.9 : 0.7,
      })),
  ];
}
