'use client';
import { ArrowUp, ArrowUpRight, Globe } from 'lucide-react';
import { sections, label } from '@/lib/directory';
import { studio, tel, phone } from '@/lib/studio';
import { useChromeActions } from './actions';
import { Mark } from './common';
import Matrix from './matrix';
import { CopyText, IndiaTime } from './tools';

export default function Footer() {
  const { start } = useChromeActions();
  return (
    <footer className="site-footer dark">
      <div className="wrap">
        <div className="foot-start">
          <div>
            <div className="mono">
              <Globe size={15} aria-hidden="true" />
              Chh. Sambhajinagar, IN <span>/</span> <IndiaTime seconds />
            </div>
            <h2>
              {start ? (
                <button type="button" className="foot-launch" onClick={start}>
                  Start a project{' '}
                  <span>
                    <ArrowUpRight aria-hidden="true" />
                  </span>
                </button>
              ) : (
                <a href="/contact">
                  Start a project{' '}
                  <span>
                    <ArrowUpRight aria-hidden="true" />
                  </span>
                </a>
              )}
            </h2>
          </div>
          <div className="foot-address">
            <div>
              <a href={`mailto:${studio.email}`}>{studio.email}</a>
              <CopyText value={studio.email} label="Copy email address" icon />
            </div>
            <div>
              <a href={tel}>{phone}</a>
              <span>/</span>
              <a className="foot-outer" href={studio.whatsapp} target="_blank" rel="noreferrer">
                WhatsApp <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
        <nav className="foot-nav" aria-label="Footer">
          <div>
            <a className="foot-mark" href="/" aria-label="SS Code Hub home">
              <Mark />
            </a>
            <address>
              Chhatrapati Sambhajinagar,
              <br />
              Maharashtra, India 431001
            </address>
            <div className="foot-socials">
              <a href="https://www.instagram.com/sscodehub" target="_blank" rel="noreferrer">
                Instagram <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a href="https://www.trustpilot.com/review/sscode.pages.dev" target="_blank" rel="noreferrer">
                Trustpilot <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </div>
          </div>
          {(['Explore', 'Studio', 'Services'] as const).map((group) => (
            <div key={group}>
              <h3 className="mono">
                <a href={`/${group.toLowerCase()}`}>{group}</a>
              </h3>
              {sections[group].map((path) => (
                <a href={path} key={path}>
                  {path === '/explore' ? 'All pages' : label(path)}
                </a>
              ))}
            </div>
          ))}
          <div>
            <h3 className="mono">Research</h3>
            {sections.Research.map((path) => (
              <a href={path} key={path}>
                {label(path)}
              </a>
            ))}
            <h3 className="mono">Access</h3>
            {sections.Access.map((path) => (
              <a href={path} key={path}>
                {label(path)}
              </a>
            ))}
          </div>
        </nav>
        <Matrix />
        <div className="foot-end">
          <span>© {new Date().getFullYear()} SS Code Hub</span>
          <div>
            {sections.Policies.map((path) => (
              <a key={path} href={path}>
                {label(path)}
              </a>
            ))}
          </div>
          <a href="#top" className="up-link">
            Back to top <ArrowUp size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
