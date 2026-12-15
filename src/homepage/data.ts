export * from '../../sscode/src/data';

// Project records are shared with the archived Vite build (sscode/), which still
// carries legacy https://sscodehub.in links. Rewrite studio-hosted links to
// same-site routes so the homepage does not hand link equity to the old domain.
export function studioLink(href?: string): string | undefined {
  if (!href) return href;
  const legacy = href.replace(/^https?:\/\/(?:www\.)?sscodehub\.in(?=[/?#]|$)/i, '');
  if (legacy === href) return href;
  const path = legacy.replace(/\.html(?=$|[?#])/i, '');
  return !path || path === '/#home' ? '/' : path;
}
