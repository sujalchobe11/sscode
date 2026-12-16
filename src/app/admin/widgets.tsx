'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Sparkles, Trash2, X } from 'lucide-react';
import { compactRupees, rupees, type PaymentView } from '@/lib/admin/format';
import { refreshConsole } from '@/lib/admin/store';
import { api, errorText, useToast } from './shell';

/** LED dot-matrix display, echoing the studio display in the site footer. */
export function DotBoard({
  messages,
  label,
  rows = 15,
}: {
  messages: string[];
  label?: string;
  rows?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = messages.length ? index % messages.length : 0;
  const text = messages[current] ?? '';

  useEffect(() => {
    if (messages.length < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex((i) => i + 1), 4200);
    return () => window.clearInterval(timer);
  }, [messages.length, paused]);

  useEffect(() => {
    const canvas = ref.current;
    const out = canvas?.getContext('2d');
    const raster = document.createElement('canvas');
    const type = raster.getContext('2d', { willReadFrequently: true });
    if (!canvas || !out || !type) return;
    let alive = true;
    const draw = () => {
      if (!alive) return;
      const box = canvas.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(box.width * dpr);
      canvas.height = Math.round(box.height * dpr);
      const cell = canvas.height / rows;
      const cols = Math.max(12, Math.floor(canvas.width / cell));
      raster.width = cols;
      raster.height = rows;
      type.setTransform(1, 0, 0, 1, 0, 0);
      type.clearRect(0, 0, cols, rows);
      type.font = '700 120px Instrument, Geist, Arial, sans-serif';
      const m = type.measureText(text || ' ');
      const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight || 1;
      const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 1;
      const s = Math.min((cols - 4) / w, (rows - 4) / h);
      const x = (cols - w * s) / 2 + m.actualBoundingBoxLeft * s;
      const y = rows / 2 + ((m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * s) / 2;
      type.setTransform(s, 0, 0, s, x, y);
      type.fillStyle = '#000';
      type.fillText(text, 0, 0);
      type.setTransform(1, 0, 0, 1, 0, 0);
      const mask = type.getImageData(0, 0, cols, rows).data;
      out.fillStyle = '#0f100e';
      out.fillRect(0, 0, canvas.width, canvas.height);
      const offset = (canvas.width - cols * cell) / 2;
      const radius = cell * 0.36;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          out.fillStyle = mask[(row * cols + col) * 4 + 3] > 100 ? '#ff5a1f' : '#262722';
          out.beginPath();
          out.arc(offset + (col + 0.5) * cell, (row + 0.5) * cell, radius, 0, Math.PI * 2);
          out.fill();
        }
      }
      canvas.dataset.ready = 'true';
    };
    document.fonts.ready.then(draw);
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => {
      alive = false;
      observer.disconnect();
    };
  }, [text, rows]);

  return (
    <div className="dot-board" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <canvas ref={ref} aria-hidden="true" />
      {label && (
        <ul className="c-sr" aria-label={label}>
          {messages.map((message, i) => (
            <li key={i}>{message}</li>
          ))}
        </ul>
      )}
      {messages.length > 1 && (
        <div className="dot-steps" aria-hidden="true">
          {messages.map((_, i) => (
            <i key={i} data-on={i === current} />
          ))}
        </div>
      )}
    </div>
  );
}

function niceCeil(value: number) {
  const power = 10 ** Math.floor(Math.log10(value));
  const n = value / power;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * power;
}

export function RevenueChart({ weeks }: { weeks: { label: string; paise: number; n: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const top = niceCeil(Math.max(100_000, ...weeks.map((w) => w.paise)));
  const width = 640;
  const left = 58;
  const bottom = 196;
  const plot = 170;
  const step = (width - left - 6) / Math.max(1, weeks.length);
  const active = hover === null ? null : weeks[hover];
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${width} 226`} aria-hidden="true">
        {[0, 0.5, 1].map((f) => {
          const y = bottom - f * plot;
          return (
            <g key={f}>
              <line x1={left} x2={width - 6} y1={y} y2={y} className="chart-grid" />
              <text x={left - 10} y={y + 4} textAnchor="end" className="chart-axis">
                {compactRupees(top * f)}
              </text>
            </g>
          );
        })}
        {weeks.map((w, i) => {
          const h = w.paise ? Math.max(4, (w.paise / top) * plot) : 0;
          const x = left + i * step + step * 0.2;
          const bw = step * 0.6;
          return (
            <g key={w.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect
                x={left + i * step}
                y={bottom - plot}
                width={step}
                height={plot + 24}
                fill="transparent"
              />
              <rect
                x={x}
                y={bottom - h}
                width={bw}
                height={h}
                rx={4}
                className={`chart-bar${i === weeks.length - 1 ? ' is-now' : ''}${hover === i ? ' is-hover' : ''}`}
              />
              <text x={x + bw / 2} y={bottom + 20} textAnchor="middle" className="chart-axis">
                {w.label}
              </text>
            </g>
          );
        })}
      </svg>
      {active && hover !== null && (
        <div className="chart-tip" style={{ left: `${((left + hover * step + step / 2) / width) * 100}%` }}>
          <strong>{rupees(active.paise)}</strong>
          <span>
            {active.n} verified · week of {active.label}
          </span>
        </div>
      )}
      <table className="c-sr">
        <caption>Verified revenue by week</caption>
        <tbody>
          {weeks.map((w) => (
            <tr key={w.label}>
              <th scope="row">Week of {w.label}</th>
              <td>
                {rupees(w.paise)}, {w.n} payments
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

/** Right-hand drawer built on a modal <dialog>: focus trap, Escape and backdrop close. */
export function SidePanel({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="panel"
      aria-label={label}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      <button type="button" className="c-icon panel-close" aria-label="Close details" onClick={onClose}>
        <X size={18} aria-hidden="true" />
      </button>
      <div className="panel-body">{open && children}</div>
    </dialog>
  );
}

export function QuickQueue({ rows }: { rows: PaymentView[] }) {
  const notify = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  async function verify(id: string) {
    setBusy(id);
    try {
      await api('/api/admin/records', 'PATCH', { type: 'payment', ids: [id], status: 'verified' });
      notify(`${id} verified`);
      refreshConsole();
    } catch (error) {
      notify(errorText(error), 'error');
    } finally {
      setBusy(null);
    }
  }
  if (!rows.length)
    return (
      <p className="c-empty-line">
        Nothing waiting. New receipts appear here as customers confirm transfers.
      </p>
    );
  return (
    <ul className="queue">
      {rows.map((p) => (
        <li key={p.id}>
          <div className="queue-meta">
            <span className="c-mono">{p.id}</span>
            <strong>{rupees(p.paise)}</strong>
            <span>
              {p.product} · {p.age}
            </span>
          </div>
          <div className="queue-actions">
            <Link className="c-btn c-btn-ghost c-btn-sm" href={`/admin/payments?status=pending&q=${p.id}`}>
              Open
            </Link>
            <button
              type="button"
              className="c-btn c-btn-sm"
              disabled={busy === p.id}
              aria-label={`Verify ${p.id}`}
              onClick={() => verify(p.id)}
            >
              <Check size={15} aria-hidden="true" /> Verify
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function SampleData({ count }: { count: number }) {
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  async function run(method: 'POST' | 'DELETE') {
    setBusy(true);
    try {
      const result = await api<{ message: string }>('/api/admin/sample', method);
      notify(result.message);
      refreshConsole();
    } catch (error) {
      notify(errorText(error), 'error');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="sample-controls">
      <button type="button" className="c-btn c-btn-hot" disabled={busy} onClick={() => run('POST')}>
        <Sparkles size={16} aria-hidden="true" /> {count ? 'Reload sample data' : 'Load sample data'}
      </button>
      {count > 0 && (
        <button type="button" className="c-btn c-btn-ghost" disabled={busy} onClick={() => run('DELETE')}>
          <Trash2 size={16} aria-hidden="true" /> Clear sample data ({count})
        </button>
      )}
    </div>
  );
}
