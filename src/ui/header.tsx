'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, Search, X } from 'lucide-react';
import { allPaths, destinations, label, menuGroups, sections, type Route } from '@/lib/directory';
import { useChromeActions } from './actions';
import { Brand } from './common';

function Finder({ close }: { close: () => void }) {
  const [value, setValue] = useState('');
  const terms = value.trim().toLowerCase().split(/\s+/);
  const matching = allPaths.filter((path) =>
    terms.every((term) => `${path} ${destinations[path].join(' ')}`.toLowerCase().includes(term)),
  );
  const list: Route[] = value.trim()
    ? matching
    : ['/explore', '/services', '/showcase', '/plans', '/careers', '/contact', '/pay'];
  return (
    <>
      <form
        role="search"
        className="find-input"
        onSubmit={(event) => {
          event.preventDefault();
          if (list[0]) location.assign(list[0]);
        }}
      >
        <Search size={22} aria-hidden="true" />
        <input
          type="text"
          inputMode="search"
          aria-label="Search the studio"
          autoComplete="off"
          placeholder="Search services, projects, people…"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              close();
            }
          }}
        />
        <button type="button" onClick={close} aria-label="Close search">
          <X size={20} aria-hidden="true" />
        </button>
      </form>
      <div className="find-results">
        <div className="mono" role="status">
          {value ? `${list.length} result${list.length === 1 ? '' : 's'}` : 'Quick links'}
        </div>
        {!list.length && (
          <p>
            No matches. Try “app”, “cost” or “AI”, or <a href="/explore">browse the directory</a>.
          </p>
        )}
        {list.map((path) => (
          <a key={path} href={path}>
            <span>{destinations[path][0]}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        ))}
      </div>
    </>
  );
}

export default function Header() {
  const path = usePathname();
  const { start: startAction, pay: payAction } = useChromeActions();
  const [open, setOpen] = useState<string | null>(null);
  const [mode, setMode] = useState<'menu' | 'search'>('menu');
  const nav = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  function launch(next: 'menu' | 'search') {
    setOpen(null);
    setMode(next);
    if (!dialog.current?.open) dialog.current?.showModal();
    requestAnimationFrame(() =>
      dialog.current
        ?.querySelector<HTMLElement>(next === 'search' ? 'input' : 'button[aria-label="Close menu"]')
        ?.focus(),
    );
  }
  useEffect(() => {
    const outside = (event: Event) => {
      if (!nav.current?.contains(event.target as Node)) setOpen(null);
    };
    const shortcut = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        nav.current?.querySelector<HTMLButtonElement>('[aria-expanded=true]')?.focus();
        setOpen(null);
      }
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault();
        launch('search');
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', shortcut);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', shortcut);
    };
  }, []);

  const close = () => dialog.current?.close();

  return (
    <header className="site-head">
      <div className="wrap mast">
        <Brand />
        <nav aria-label="Main navigation" ref={nav} className="mast-nav">
          {menuGroups.map((group, i) => {
            const active = [
              ...(sections[group] as readonly string[]),
              `/${group.toLowerCase()}`,
              ...(i === 0 ? sections.Research : []),
            ].includes(path);
            return (
              <div
                key={group}
                className="mast-group"
                onFocus={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setOpen(null);
                }}
              >
                <button
                  type="button"
                  aria-expanded={open === group}
                  aria-controls={`group-${group}`}
                  data-active={active}
                  onClick={() => setOpen(open === group ? null : group)}
                >
                  {group}
                  <ChevronDown size={14} aria-hidden="true" />
                </button>
                <div className="mast-sheet" id={`group-${group}`} hidden={open !== group}>
                  <a className="mast-intro" href={`/${group.toLowerCase()}`}>
                    {['Explore all pages', 'How we work', 'All services'][i]}
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                  {sections[group]
                    .filter((route) => route !== `/${group.toLowerCase()}`)
                    .map((route) => (
                      <a href={route} key={route} aria-current={path === route ? 'page' : undefined}>
                        {label(route)}
                        <ArrowRight size={15} aria-hidden="true" />
                      </a>
                    ))}
                  {i === 0 && (
                    <a href="/research/architecture">
                      Research manuals
                      <ArrowRight size={15} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </nav>
        <div className="mast-cta">
          <button
            aria-label="Search pages"
            title="Search pages (Ctrl or Command + K)"
            className="mast-find"
            onClick={() => launch('search')}
          >
            <Search size={19} aria-hidden="true" />
          </button>
          {payAction ? (
            <button type="button" className="mast-pay" onClick={payAction}>
              Pay advance
            </button>
          ) : (
            <a className="mast-pay" href="/pay">
              Pay advance
            </a>
          )}
          {startAction ? (
            <button type="button" className="btn" onClick={startAction}>
              Start a project <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          ) : (
            <a className="btn" href="/contact">
              Start a project <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          )}
          <button className="mast-menu" aria-label="Open menu" onClick={() => launch('menu')}>
            <Menu size={25} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="read-bar" aria-hidden="true" />
      <dialog
        ref={dialog}
        onClose={() => setMode('menu')}
        className={mode === 'menu' ? 'nav-mobile' : 'nav-search'}
        aria-label={mode === 'menu' ? 'Site menu' : 'Find a page'}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        {mode === 'search' ? (
          <Finder close={close} />
        ) : (
          <div className="nav-mobile-body">
            <div className="spread">
              <Brand />
              <button className="round-btn" aria-label="Close menu" onClick={close}>
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <button className="mobile-find" onClick={() => launch('search')}>
              <Search size={18} aria-hidden="true" /> Find a page
            </button>
            <nav aria-label="Mobile navigation">
              <a className="mobile-home" href="/">
                Home <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              {Object.entries(sections).map(([section, links]) => (
                <details name="mobile-links" key={section}>
                  <summary>
                    {section}
                    <ChevronDown size={20} aria-hidden="true" />
                  </summary>
                  {section === 'Services' && <a href="/services">All services</a>}
                  {links.map((route) => (
                    <a key={route} href={route} aria-current={path === route ? 'page' : undefined}>
                      {label(route)}
                      <ArrowRight size={17} aria-hidden="true" />
                    </a>
                  ))}
                </details>
              ))}
            </nav>
            <div className="row">
              {startAction ? (
                <button
                  type="button"
                  className="btn hot"
                  onClick={() => {
                    close();
                    requestAnimationFrame(startAction);
                  }}
                >
                  Start a project
                </button>
              ) : (
                <a className="btn hot" href="/contact">
                  Start a project
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              )}
              {payAction ? (
                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    close();
                    requestAnimationFrame(payAction);
                  }}
                >
                  Pay advance
                </button>
              ) : (
                <a className="text-link" href="/pay">
                  Pay advance
                </a>
              )}
            </div>
          </div>
        )}
      </dialog>
    </header>
  );
}
