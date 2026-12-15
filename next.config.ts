import type { NextConfig } from 'next';

const legacy = [
  'about',
  'careers',
  'guide',
  'terms',
  'privacy',
  'admin',
  'web-breakdown',
  'app-breakdown',
  'web-development',
  'mobile-app-development',
  'ecommerce-development',
  'custom-software-development',
  'business-automation',
  'ai-development',
  'web-development-chhatrapati-sambhajinagar',
  'projects/alpha-ai',
  'projects/dbatu-sgpa-calculator',
  'contact',
  'services',
  'plans',
  'refund-policy',
];

const nextConfig: NextConfig = {
  devIndicators: false,
  async rewrites() {
    // The homepage is a native Next.js route. Keep the two Research spelling aliases
    // resolving without an extra redirect; full legacy redirects live below.
    return {
      beforeFiles: [],
      afterFiles: [
        { source: '/Research/architecture', destination: '/research/architecture' },
        { source: '/Research/projectoverview', destination: '/research/projectoverview' },
      ],
      fallback: [],
    };
  },
  async redirects() {
    const aliases = [
      ['/index.html', '/'],
      ['/index', '/'],
      ['/home', '/'],
      ['/home.html', '/'],
      ...legacy.map((path) => [`/${path}.html`, `/${path}`]),
      ['/Research/architecture.html', '/research/architecture'],
      ['/Research/projectoverview.html', '/research/projectoverview'],
      ['/research', '/research/architecture'],
      ['/manual', '/research/projectoverview'],
      ['/projects', '/showcase'],
      ['/work', '/showcase'],
      ['/showcase-lab', '/showcase'],
      ['/pricing', '/plans'],
      ['/team', '/about#team'],
      ['/about-us', '/about'],
      ['/user-guide', '/guide'],
      ['/questions', '/faq'],
      ['/privacy-policy', '/privacy'],
      ['/terms-and-conditions', '/terms'],
      ['/refunds', '/refund-policy'],
      ['/refund', '/refund-policy'],
      ['/checkout', '/pay'],
      ['/pay-advance', '/pay'],
      ['/intern', '/intern-login'],
      ['/intern-portal', '/intern-login'],
      ['/services/:service', '/:service'],
      ['/studio/:section', '/:section'],
      ['/explore/:section', '/:section'],
    ];
    return aliases.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
};

export default nextConfig;
