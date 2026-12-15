import type { MetadataRoute } from 'next';
import { origin } from '@/lib/directory';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // /admin, /pay and /intern-login stay crawlable so crawlers can read
        // their noindex directives (HTML meta and X-Robots-Tag header). Only
        // API endpoints are disallowed.
        disallow: ['/api/'],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
