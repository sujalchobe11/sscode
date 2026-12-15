'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react';
import { consoleApi, refreshConsole } from '@/lib/admin/store';
import { Mark } from '@/ui/common';
import { IndiaTime } from '@/ui/tools';

type Tone = 'ok' | 'error';
type Counts = { pending: number; briefs: number; applications: number };

const ToastContext = createContext<(text: string, tone?: Tone) => void>(() => {});
export const useToast = () => useContext(ToastContext);
export const errorText = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong. Try again.';

/** Console request. Throws the console's message on failure. */
export async function api<T = Record<string, unknown>>(
  url: string,
  method: 'POST' | 'PATCH' | 'DELETE',
  body: unknown = {},
): Promise<T> {
  // A 401 also swaps the gate back to the sign-in screen.
  return consoleApi<T>(url, method, body);
}

const nav: { href: string; label: string; icon: LucideIcon; count?: keyof Counts }[] = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/payments', label: 'Payments', icon: Wallet, count: 'pending' },
  { href: '/admin/leads', label: 'Project briefs', icon: BriefcaseBusiness, count: 'briefs' },
  { href: '/admin/applications', label: 'Applications', icon: Users, count: 'applications' },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function Shell({
  admin,
  counts,
  children,
}: {
  admin: { name: string; email: string };
  counts: Counts;
  children: ReactNode;
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [live, setLive] = useState(true);
  const [toasts, setToasts] = useState<{ id: number; text: string; tone: Tone }[]>([]);
  const tray = useRef<HTMLDivElement>(null);

  const notify = useCallback((text: string, tone: Tone = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list.slice(-2), { id, text, tone }]);
    window.setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 4600);
  }, []);

  // The tray is a manual popover, so notices appear above open side panels.
  useEffect(() => {
    const el = tray.current;
    if (!el || typeof el.showPopover !== 'function') return;
    try {
      if (el.matches(':popover-open')) el.hidePopover();
      if (toasts.length) el.showPopover();
    } catch {
      // Older browsers render the tray inline instead.
    }
  }, [toasts]);

  // Live mode refreshes console data every 20 seconds while the tab is visible.
  useEffect(() => {
    if (!live) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible' && !document.querySelector('dialog[open]')) refreshConsole();
    }, 20_000);
    return () => window.clearInterval(timer);
  }, [live]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  async function signOut() {
    await consoleApi('/api/admin/auth', 'DELETE').catch(() => undefined);
    refreshConsole();
  }

  const current =
    nav.find((item) => (item.href === '/admin' ? path === '/admin' : path.startsWith(item.href))) ?? nav[0];
  const initials = admin.name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <ToastContext.Provider value={notify}>
      <div className="console" data-nav={open ? 'open' : 'closed'}>
        <a className="c-skip" href="#console-main">
          Skip to content
        </a>
        <aside className="rail" id="console-nav" aria-label="Console">
          <div className="rail-brand">
            <Link href="/admin" className="rail-mark" aria-label="Studio console overview">
              <Mark />
            </Link>
            <div>
              <strong>SS Code Hub</strong>
              <span>Studio console</span>
            </div>
            <button
              type="button"
              className="rail-close"
              aria-label="Close navigation"
              onClick={() => setOpen(false)}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Console sections">
            {nav.map((item) => {
              const Icon = item.icon;
              const n = item.count ? counts[item.count] : 0;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={current.href === item.href ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{item.label}</span>
                  {n > 0 && (
                    <span className="rail-count">
                      {n}
                      <span className="c-sr"> waiting</span>
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
          <div className="rail-foot">
            <div className="rail-user">
              <span className="avatar" aria-hidden="true">
                {initials}
              </span>
              <div>
                <strong>{admin.name}</strong>
                <span>{admin.email}</span>
              </div>
            </div>
            <a className="rail-action" href="/" target="_blank" rel="noreferrer">
              <ArrowUpRight size={15} aria-hidden="true" /> View website
            </a>
            <button type="button" className="rail-action" onClick={signOut}>
              <LogOut size={15} aria-hidden="true" /> Sign out
            </button>
          </div>
        </aside>
        <div className="rail-scrim" aria-hidden="true" onClick={() => setOpen(false)} />
        <div className="stage">
          <header className="topbar">
            <button
              type="button"
              className="topbar-menu"
              aria-label="Open navigation"
              aria-controls="console-nav"
              aria-expanded={open}
              onClick={() => setOpen(true)}
            >
              <Menu size={20} aria-hidden="true" />
            </button>
            <p className="topbar-crumb c-mono">
              Console <span aria-hidden="true">/</span> {current.label}
            </p>
            <span className="topbar-clock c-mono">
              <IndiaTime />
            </span>
            <button
              type="button"
              className="live"
              aria-pressed={live}
              title="Refresh data every 20 seconds"
              onClick={() => setLive((value) => !value)}
            >
              <i aria-hidden="true" />
              Live
            </button>
          </header>
          <main id="console-main" className="stage-main">
            {children}
          </main>
        </div>
        <div ref={tray} popover="manual" className="toasts" role="status" aria-live="polite">
          {toasts.map((toast) => (
            <p key={toast.id} className="toast" data-tone={toast.tone}>
              {toast.text}
            </p>
          ))}
        </div>
      </div>
    </ToastContext.Provider>
  );
}
