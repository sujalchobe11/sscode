import { headers } from 'next/headers';

// Private systems own authentication. An unset intern URL deliberately keeps
// sign-in in the onboarding invitation, as in the original repository.
export async function portal(kind: 'admin' | 'intern') {
  const request = await headers();
  const current = request.get('host')?.split(':')[0].toLowerCase();
  const dest =
    kind === 'admin'
      ? process.env.STUDIO_ADMIN_PORTAL_URL || 'https://sscodehub.in/admin.html'
      : process.env.INTERN_PORTAL_URL || process.env.VITE_INTERN_PORTAL_URL;
  if (!dest) return null;
  try {
    const url = new URL(dest);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    if (url.hostname === current && /^\/(admin|intern|intern-login)(\.html)?\/?$/i.test(url.pathname))
      return null;
    return url.href;
  } catch {
    return null;
  }
}
