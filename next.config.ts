import type { NextConfig } from 'next';

// Legacy redirects and Research case-alias rewrites live in `public/_redirects`
// because Cloudflare Pages serves the static export (`out/`) directly.
const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  allowedDevOrigins: ['3000-ianr5c7gke8l81qxenhoe.e2b.app'],
  devIndicators: false,
};

export default nextConfig;
