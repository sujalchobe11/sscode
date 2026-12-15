// Private systems own authentication. Unset destinations deliberately stay
// on this site instead of redirecting to an assumed legacy endpoint.
// Evaluated at build time for Cloudflare Pages static export; the client guard
// in `src/ui/portal-action.tsx` suppresses self-redirect loops at runtime.
export function portalUrl(kind: 'admin' | 'intern'): string | null {
  const dest =
    kind === 'admin'
      ? process.env.NEXT_PUBLIC_STUDIO_ADMIN_PORTAL_URL || process.env.STUDIO_ADMIN_PORTAL_URL
      : process.env.NEXT_PUBLIC_INTERN_PORTAL_URL ||
        process.env.INTERN_PORTAL_URL ||
        process.env.VITE_INTERN_PORTAL_URL;
  if (!dest) return null;
  try {
    const url = new URL(dest);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    const destinationHost = url.hostname.toLowerCase().replace(/^www\./, '');
    if (
      kind === 'admin' &&
      destinationHost === 'sscodehub.in' &&
      /^\/(admin|admin\.html)\/?$/i.test(url.pathname)
    ) {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}

export function isSelfLoop(href: string, currentHost: string): boolean {
  try {
    const url = new URL(href);
    const host = currentHost.split(':')[0].toLowerCase().replace(/^www\./, '');
    return (
      url.hostname.toLowerCase().replace(/^www\./, '') === host &&
      /^\/(admin|intern|intern-login)(\.html)?\/?$/i.test(url.pathname)
    );
  } catch {
    return true;
  }
}
