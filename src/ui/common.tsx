import type { ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import { brief } from '@/lib/studio';

export function Mark() {
  return (
    <svg viewBox="0 0 60 34" fill="currentColor" aria-hidden="true">
      <path d="M34.8 2H14.1a9.4 9.4 0 0 0 0 18.8h7a1.9 1.9 0 0 1 0 3.8H5L0 32h21.6a9.4 9.4 0 0 0 0-18.8h-7a1.9 1.9 0 0 1 0-3.8h15.2z" />
      <path d="M60 2H42.2a9.4 9.4 0 0 0 0 18.8H46a1.9 1.9 0 0 1 0 3.8H33.5A12.7 12.7 0 0 1 29.8 32h16.6a9.4 9.4 0 0 0 0-18.8h-3.7a1.9 1.9 0 0 1 0-3.8H55z" />
    </svg>
  );
}
export function Brand() {
  return (
    <a className="brand" href="/" aria-label="Siftspan home">
      <Mark />
      <span className="brand-text">
        <span className="brand-strong">Sift</span>span<span className="brand-dot">.</span>
      </span>
    </a>
  );
}
export function Kicker({ children }: { children: ReactNode }) {
  return (
    <div className="kicker mono">
      <i aria-hidden="true" />
      {children}
    </div>
  );
}
export function Dot() {
  return (
    <span className="stop" aria-hidden="true">
      .
    </span>
  );
}
export function Action({
  href,
  children,
  kind = '',
  external = false,
}: {
  href: string;
  children: ReactNode;
  kind?: string;
  external?: boolean;
}) {
  return (
    <a
      className={`btn ${kind}`}
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
    >
      {children}
      <ArrowUpRight size={18} aria-hidden="true" />
    </a>
  );
}
export function Start({
  service,
  children,
  kind = 'hot',
}: {
  service?: string;
  children?: ReactNode;
  kind?: string;
}) {
  return (
    <Action href={service ? brief(service) : '/contact'} kind={kind}>
      {children ?? 'Start a project'}
    </Action>
  );
}
export function More({
  href,
  children,
  external = false,
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
}) {
  return (
    <a
      className="text-link"
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
    >
      {children}
      {external ? <ArrowUpRight size={17} /> : <ArrowRight size={17} />}
    </a>
  );
}
export function Fold({
  title,
  children,
  open = false,
  name,
}: {
  title: ReactNode;
  children: ReactNode;
  open?: boolean;
  name?: string;
}) {
  return (
    <details className="fold" name={name} open={open}>
      <summary>
        {title}
        <Plus aria-hidden="true" size={21} />
      </summary>
      <div className="fold-inner">{children}</div>
    </details>
  );
}
export function Pic({
  id,
  alt = '',
  className = '',
  eager = false,
  sizes = '100vw',
}: {
  id: string;
  alt?: string;
  className?: string;
  eager?: boolean;
  sizes?: string;
}) {
  const format = id === 'relay' ? 'png' : 'webp';
  // The city hero is served from a 2400px master; smaller viewports take the 1200px rendition.
  const srcSet = id === 'city' ? `/art/city-1200.webp 1200w, /art/city.webp 2400w` : undefined;
  return (
    <picture style={{ display: 'contents' }}>
      <img
        className={className}
        src={`/art/${id}.${format}`}
        srcSet={srcSet}
        sizes={srcSet ? sizes : undefined}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
      />
    </picture>
  );
}
export function WorkPic({ id, title, eager = false }: { id: string; title: string; eager?: boolean }) {
  return (
    <picture>
      <source srcSet={`/work/${id}.avif`} type="image/avif" />
      <img
        src={`/work/${id}.webp`}
        alt={`${title} interface`}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </picture>
  );
}
