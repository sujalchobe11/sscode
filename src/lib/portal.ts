// Private systems own authentication. An unset intern URL deliberately keeps
// sign-in in the onboarding invitation, as in the original repository.
// Evaluated at build time for Cloudflare Pages static export; the client guard
// in `src/ui/portal-action.tsx` suppresses self-redirect loops at runtime.
export function portalUrl(kind: 'admin' | 'intern'): string | null {
  const dest =
    kind === 'admin'
      ? process.env.NEXT_PUBLIC_STUDIO_ADMIN_PORTAL_URL ||
        process.env.STUDIO_ADMIN_PORTAL_URL ||
        'https://sscodehub.in/admin.html'
      : process.env.NEXT_PUBLIC_INTERN_PORTAL_URL ||
        process.env.INTERN_PORTAL_URL ||
        process.env.VITE_INTERN_PORTAL_URL;
  if (!dest) return null;
  try {
    const url = new URL(dest);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function isSelfLoop(href: string, currentHost: string): boolean {
  try {
    const url = new URL(href);
    const host = currentHost.split(':')[0].toLowerCase();
    return url.hostname === host && /^\/(admin|intern|intern-login)(\.html)?\/?$/i.test(url.pathname);
  } catch {
    return true;
  }
}
