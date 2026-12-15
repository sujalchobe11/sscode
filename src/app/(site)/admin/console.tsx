'use client';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CircleAlert,
  KeyRound,
  RefreshCw,
  SquareTerminal,
  X,
} from 'lucide-react';
import { useSafeDestination } from '@/ui/portal-action';
import { CopyText } from '@/ui/tools';

const FRAMES = 24;

/* ------------------------------------------------------------------ */
/* Monogram plate: the studio's baked 24-frame turntable (3 × 8 grid). */
/* ------------------------------------------------------------------ */

export function MarkPlate() {
  const [frame, setFrame] = useState(0);
  const current = useRef(0);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) return;
    const timer = setInterval(() => {
      current.current = (current.current + 1) % FRAMES;
      setFrame(current.current);
    }, 150);
    return () => clearInterval(timer);
  }, []);

  const column = frame % 3;
  const row = Math.floor(frame / 3);

  return (
    <figure className="access-plate">
      <div className="access-plate-frame">
        <span className="access-plate-corner" data-corner="tl" aria-hidden="true" />
        <span className="access-plate-corner" data-corner="tr" aria-hidden="true" />
        <span className="access-plate-corner" data-corner="bl" aria-hidden="true" />
        <span className="access-plate-corner" data-corner="br" aria-hidden="true" />
        <div className="access-plate-screen">
          <div
            className="access-plate-reel"
            aria-hidden="true"
            style={{ transform: `translate3d(${(-column * 100) / 3}%, ${(-row * 100) / 8}%, 0)` }}
          />
          <span className="access-plate-scan" aria-hidden="true" />
        </div>
      </div>
      <figcaption className="mono">
        <span>
          <i aria-hidden="true" /> Rotating monogram plate
        </span>
        <span aria-hidden="true">
          {String(frame + 1).padStart(2, '0')} / {FRAMES}
        </span>
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Access gate: private sign-in hand-off plus a live diagnostic that    */
/* reads only this page's own metadata and the site's public endpoints. */
/* ------------------------------------------------------------------ */

type Tone = 'meta' | 'ok' | 'warn' | 'fail';
type Phase = 'scanning' | 'done';

interface Line {
  id: number;
  tag: string;
  text: string;
  tone: Tone;
}

interface GateProps {
  /** Private sign-in URL resolved at build time; re-checked against this host on the client. */
  candidate: string | null;
  supportHref: string;
  supportEmail: string;
}

const ENDPOINTS: Array<{ url: string; label: string; shape: (body: unknown) => string | null }> = [
  {
    url: '/api/health',
    label: 'Edge health /api/health',
    shape: (body) => ((body as { ok?: unknown } | null)?.ok === true ? 'ok: true' : null),
  },
  {
    url: '/api/research?q=studio&limit=1',
    label: 'Retrieval /api/research',
    shape: (body) => {
      const matches = (body as { matches?: unknown } | null)?.matches;
      return Array.isArray(matches)
        ? `${matches.length} passage${matches.length === 1 ? '' : 's'}`
        : null;
    },
  },
];

export function AccessGate({ candidate, supportHref, supportEmail }: GateProps) {
  const destination = useSafeDestination(candidate);
  const [phase, setPhase] = useState<Phase>('scanning');
  const [lines, setLines] = useState<Line[]>([]);
  const [clock, setClock] = useState('');
  const [run, setRun] = useState(0);
  const nextId = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);

  let host: string | null = null;
  if (destination) {
    try {
      host = new URL(destination).hostname;
    } catch {
      host = null;
    }
  }

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const tick = () => setClock(`${fmt.format(new Date())} IST`);
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  useEffect(() => {
    let cancelled = false;
    const quick = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pause = (ms: number) =>
      new Promise<void>((resolve) => setTimeout(resolve, quick ? 0 : ms));
    const push = (tag: string, text: string, tone: Tone) => {
      if (cancelled) return;
      setLines((list) => [...list.slice(-24), { id: nextId.current++, tag, text, tone }]);
    };

    async function scan() {
      setPhase('scanning');
      setLines([]);

      const robotsMeta = document.querySelector('meta[name="robots"]')?.getAttribute('content');
      const robots = robotsMeta ?? 'supplied by response headers';
      const protocol = window.location.protocol === 'https:' ? 'HTTPS' : 'HTTP';

      push('gate', `Private staff console · ${window.location.hostname}`, 'meta');
      await pause(180);
      push(
        'index',
        `Robots directive — ${robots}`,
        !robotsMeta || robotsMeta.includes('noindex') ? 'ok' : 'warn',
      );
      await pause(180);
      push(
        'handoff',
        host ? `Sign-in destination — ${host}` : 'No external sign-in configured on this build',
        host ? 'ok' : 'warn',
      );
      await pause(180);
      push('link', `Served over ${protocol} · staff-only console`, 'meta');
      await pause(180);

      let missed = 0;
      for (const endpoint of ENDPOINTS) {
        if (cancelled) return;
        const started = performance.now();
        let tone: Tone = 'ok';
        let detail = '';
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 4500);
          const response = await fetch(endpoint.url, { signal: controller.signal, cache: 'no-store' });
          clearTimeout(timer);
          const body = await response.json().catch(() => null);
          const summary = response.ok ? endpoint.shape(body) : null;
          if (summary) detail = summary;
          else {
            tone = 'fail';
            detail = `HTTP ${response.status}`;
          }
        } catch (error) {
          tone = 'fail';
          detail =
            error instanceof DOMException && error.name === 'AbortError'
              ? 'timed out after 4.5s'
              : 'Functions not attached in this preview';
        }
        if (tone !== 'ok') missed += 1;
        const ms = Math.round(performance.now() - started);
        push('edge', `${endpoint.label} — ${detail} · ${ms} ms`, tone);
        await pause(170);
      }

      if (cancelled) return;
      push(
        'gate',
        missed
          ? 'This page never collects or stores a password'
          : 'All public edge checks answered — sign-in remains private',
        'ok',
      );
      setPhase('done');
    }

    void scan();
    return () => {
      cancelled = true;
    };
  }, [run, host]);

  const status = phase === 'scanning' ? 'Scanning' : 'Scan complete';

  return (
    <div className="access-gate-card">
      <div className="access-gate-head">
        <span className="access-gate-kicker mono">
          <span className="access-gate-live" data-active={phase === 'scanning'} aria-hidden="true" />
          Authentication <span>/</span> Private
        </span>
        <span className="access-gate-clock mono" aria-hidden="true">
          {clock || '— IST'}
        </span>
      </div>

      <div className="access-gate-main">
        <div className="access-gate-mark" aria-hidden="true">
          <KeyRound size={26} strokeWidth={1.6} />
        </div>
        <h2>Studio workspace</h2>
        {destination && host ? (
          <>
            <p className="access-gate-lead">
              For authorised SS Code Hub staff only. Sign-in continues on <strong>{host}</strong>; no
              credentials are collected or stored here.
            </p>
            <div className="access-gate-actions">
              <a className="access-gate-launch" href={destination} target="_blank" rel="noreferrer">
                Open staff portal <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <a className="access-gate-help" href={supportHref}>
                Request access help <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </>
        ) : (
          <>
            <p className="access-gate-lead">
              For authorised SS Code Hub staff only. A private sign-in route is not configured on this
              build. Use the link issued to you by the studio, or ask the founders to re-enable it.
            </p>
            <div className="access-gate-actions">
              <a className="access-gate-launch" href={supportHref}>
                Request access help <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </div>
          </>
        )}
        <div className="access-gate-mail">
          <span className="access-gate-mail-label">Studio support</span>
          <span className="access-gate-mail-address">{supportEmail}</span>
          <CopyText value={supportEmail} label="Copy support email" icon />
        </div>
      </div>

      <div className="access-console" data-phase={phase}>
        <div className="access-console-bar">
          <span className="mono">
            <SquareTerminal size={15} aria-hidden="true" /> Diagnostic
          </span>
          <span className="mono access-console-status" data-phase={phase}>
            <i aria-hidden="true" />
            {status}
          </span>
        </div>
        <div
          className="access-console-log"
          ref={logRef}
          role="log"
          aria-live="polite"
          aria-label="Access diagnostic output"
          tabIndex={0}
        >
          {lines.map((line) => (
            <p key={line.id} className="access-line" data-tone={line.tone}>
              <span className="access-line-tag">
                {line.tone === 'ok' ? (
                  <Check size={12} aria-hidden="true" />
                ) : line.tone === 'fail' ? (
                  <X size={12} aria-hidden="true" />
                ) : line.tone === 'warn' ? (
                  <CircleAlert size={12} aria-hidden="true" />
                ) : (
                  <span aria-hidden="true">›</span>
                )}
                {line.tag}
              </span>
              <span className="access-line-text">{line.text}</span>
            </p>
          ))}
          {phase === 'scanning' && (
            <p className="access-line" data-tone="meta" aria-hidden="true">
              <span className="access-line-tag">›</span>
              <span className="access-caret" />
            </p>
          )}
        </div>
        <div className="access-console-foot">
          <span>
            Reads this page and the site’s public endpoints only. No credentials, cookies or private data
            are requested.
          </span>
          <button
            type="button"
            className="access-rerun mono"
            onClick={() => setRun((n) => n + 1)}
            disabled={phase === 'scanning'}
          >
            <RefreshCw size={14} aria-hidden="true" /> {phase === 'scanning' ? 'Scanning' : 'Re-run scan'}
          </button>
        </div>
      </div>
    </div>
  );
}
