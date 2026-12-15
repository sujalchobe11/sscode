import {
  ArrowDown,
  ArrowUpRight,
  EyeOff,
  Fingerprint,
  LockKeyhole,
  ServerCog,
  ShieldCheck,
} from 'lucide-react';
import { meta } from '@/lib/directory';
import { portalUrl } from '@/lib/portal';
import { studio, mail } from '@/lib/studio';
import { Kicker, More } from '@/ui/common';
import { IndiaTime } from '@/ui/tools';
import { AccessGate, MarkPlate } from './console';
import './access.css';

export const metadata = meta('/admin');

/** Decorative engraved seal: circular lettering spinning slowly around the monogram. */
function Seal() {
  return (
    <div className="admin-seal" aria-hidden="true">
      <svg viewBox="0 0 200 200" focusable="false">
        <defs>
          <path
            id="admin-seal-ring"
            d="M 100,100 m -78,0 a 78,78 0 1,1 156,0 a 78,78 0 1,1 -156,0"
          />
        </defs>
        <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeOpacity="0.28" />
        <circle
          cx="100"
          cy="100"
          r="60"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.3"
          strokeDasharray="2 7"
        />
        <text className="admin-seal-text">
          <textPath href="#admin-seal-ring" startOffset="0" textLength="488" lengthAdjust="spacing">
            SS CODE HUB · PRIVATE ACCESS · NO CREDENTIALS STORED · STUDIO SYSTEMS · CHH. SAMBHAJINAGAR ·
          </textPath>
        </text>
        <g transform="translate(69 89) scale(1.03)" fill="currentColor">
          <path d="M34.8 2H14.1a9.4 9.4 0 0 0 0 18.8h7a1.9 1.9 0 0 1 0 3.8H5L0 32h21.6a9.4 9.4 0 0 0 0-18.8h-7a1.9 1.9 0 0 1 0-3.8h15.2z" />
          <path d="M60 2H42.2a9.4 9.4 0 0 0 0 18.8H46a1.9 1.9 0 0 1 0 3.8H33.5A12.7 12.7 0 0 1 29.8 32h16.6a9.4 9.4 0 0 0 0-18.8h-3.7a1.9 1.9 0 0 1 0-3.8H55z" />
        </g>
      </svg>
    </div>
  );
}

const handoffSteps = [
  [
    'Arrive privately',
    'Open this page from the link issued to you. It is marked noindex and stays out of the sitemap and every directory listing.',
  ],
  [
    'Sign in upstream',
    'Credentials are entered on the studio’s private system, never here. No password field, cookie or session is created by this page.',
  ],
  [
    'Ask for a reissue',
    'Lost your link or need a new invitation? Message the founders and they will reissue the private sign-in.',
  ],
] as const;

const policies = [
  [
    'Never stored',
    'No password field, no session token and no cookie is written by this page. There is nothing on it worth taking.',
    EyeOff,
  ],
  [
    'Kept upstream',
    'Authentication belongs to the studio’s private system. This site only links out to it when a destination is configured.',
    ServerCog,
  ],
  [
    'Indexed out',
    'noindex, nofollow and noarchive are set in the page metadata and HTTP headers, and /admin is excluded from the sitemap.',
    Fingerprint,
  ],
] as const;

export default function Admin() {
  const destination = portalUrl('admin');
  const support = mail(
    studio.email,
    'Administrator access request',
    'Hello SS Code Hub, I need help accessing the studio administration portal.',
  );

  return (
    <>
      <section className="admin-vault">
        <div className="wrap admin-wrap">
          <div className="admin-topline mono">
            <span className="admin-kicker">
              <i aria-hidden="true" /> Studio systems <span>/</span> Access 01
            </span>
            <span className="admin-topline-meta">
              Chh. Sambhajinagar, IN <span aria-hidden="true">/</span> <IndiaTime seconds />
            </span>
            <span className="admin-chip">
              <LockKeyhole size={12} aria-hidden="true" /> Restricted · noindex
            </span>
          </div>

          <div className="admin-hero">
            <div className="admin-hero-copy">
              <p className="admin-eyebrow mono">Private workspace / Staff only</p>
              <h1 className="admin-title">
                <span className="admin-title-line">Admin</span>
                <span className="admin-title-line">
                  portal<span aria-hidden="true">.</span>
                </span>
              </h1>
              <p className="admin-deck">
                The studio’s inner door. This public page keeps nothing and asks for nothing — it simply
                points authorised staff to the private sign-in, and shows exactly where the line is.
              </p>
              <div className="admin-actions">
                <a className="btn hot" href="#access">
                  Open access gate <ArrowDown size={17} aria-hidden="true" />
                </a>
                <More href="/contact">Ask the founders</More>
              </div>
              <dl className="admin-facts">
                <div>
                  <dt className="mono">Indexing</dt>
                  <dd>noindex · nofollow</dd>
                </div>
                <div>
                  <dt className="mono">Credentials</dt>
                  <dd>Never collected here</dd>
                </div>
                <div>
                  <dt className="mono">Sign-in</dt>
                  <dd>Private system</dd>
                </div>
                <div>
                  <dt className="mono">Studio</dt>
                  <dd>Chh. Sambhajinagar</dd>
                </div>
              </dl>
            </div>

            <div className="admin-hero-art">
              <MarkPlate />
              <Seal />
            </div>
          </div>
        </div>
      </section>

      <section className="admin-gate" id="access" aria-labelledby="admin-gate-title">
        <div className="wrap admin-gate-grid">
          <div className="admin-gate-intro">
            <Kicker>Access gate</Kicker>
            <h2 id="admin-gate-title">
              One door.
              <br />
              No keys kept on this side.
            </h2>
            <p className="deck">
              The admin console is a hand-off, not a login form. Authentication lives in the studio’s
              private system, so there is no password to type here and no session to steal.
            </p>
            <ol className="admin-steps">
              {handoffSteps.map(([title, body], i) => (
                <li key={title}>
                  <span className="mono">0{i + 1}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <AccessGate
            candidate={destination}
            supportHref={support}
            supportEmail={studio.email}
          />
        </div>
      </section>

      <section className="admin-policy" aria-labelledby="admin-policy-title">
        <div className="wrap">
          <div className="admin-policy-head">
            <div>
              <Kicker>Access policy / 02</Kicker>
              <h2 id="admin-policy-title">Private by design.</h2>
            </div>
            <p>
              Built so that even a fully public read of this page reveals nothing worth taking. The only
              secret is the door itself, and it lives somewhere else.
            </p>
          </div>

          <div className="admin-policy-grid">
            {policies.map(([title, body, Icon], i) => (
              <article className="admin-policy-card" key={title}>
                <div className="admin-policy-card-top mono">
                  <span>0{i + 1} /</span>
                  <Icon size={22} strokeWidth={1.6} aria-hidden="true" />
                </div>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>

          <div className="admin-handoff">
            <div className="admin-handoff-flow">
              <div className="admin-node">
                <span className="mono">Step 01</span>
                <strong>Staff visitor</strong>
                <p>Arrives through the private link or the studio directory.</p>
              </div>
              <span className="admin-handoff-arrow" aria-hidden="true">
                →
              </span>
              <div className="admin-node admin-node-hot">
                <span className="mono">Step 02 · This page</span>
                <strong>/admin</strong>
                <p>noindex · nofollow · noarchive · no data stored</p>
              </div>
              <span className="admin-handoff-arrow" aria-hidden="true">
                →
              </span>
              <div className="admin-node">
                <span className="mono">Step 03</span>
                <strong>{destination ? 'Private sign-in' : 'Access help'}</strong>
                <p>
                  {destination
                    ? 'Authentication happens on the studio’s private system, over HTTPS.'
                    : 'No sign-in configured on this build — the founders issue the link directly.'}
                </p>
              </div>
            </div>
            <p className="admin-handoff-note">
              <ShieldCheck size={16} aria-hidden="true" /> The hand-off stops at this page if no private
              sign-in destination is set. Nothing here ever collects a password, PIN or one-time code.
            </p>
          </div>
        </div>
      </section>

      <div className="admin-related-band">
        <nav className="wrap admin-related" aria-label="Related studio pages">
          <span className="mono">Related pages</span>
          <More href="/guide">Client guide</More>
          <More href="/contact">Contact the studio</More>
          <a className="admin-return" href="/">
            Back to home <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </nav>
      </div>
    </>
  );
}
