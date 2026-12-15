'use client';
import { Check, Copy, Printer } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export function CopyText({
  value,
  label = 'Copy',
  icon = false,
}: {
  value: string;
  label?: string;
  icon?: boolean;
}) {
  const [status, setStatus] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus('Copied');
    } catch {
      const field = document.createElement('textarea');
      field.value = value;
      field.style.cssText = 'position:fixed;inset:0 auto auto -100vw;';
      const prev = document.activeElement as HTMLElement | null;
      document.body.appendChild(field);
      field.select();
      let done = false;
      try {
        done = document.execCommand('copy');
      } catch {
        done = false;
      }
      field.remove();
      prev?.focus({ preventScroll: true });
      if (!done) window.prompt('Copy the selected text', value);
      setStatus(done ? 'Copied' : '');
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(''), 1900);
  }
  return (
    <button
      type="button"
      className={`copy-text ${icon ? 'icon-copy' : ''}`}
      onClick={copy}
      title={status || label}
      aria-label={status || label}
    >
      {status ? <Check size={16} /> : <Copy size={16} />}
      <span aria-live="polite" className={icon ? 'sr-only' : ''}>
        {status || label}
      </span>
    </button>
  );
}
export function Print({ children = 'Print or save PDF' }: { children?: string }) {
  return (
    <button type="button" className="print-control text-link" onClick={() => window.print()}>
      <Printer size={17} />
      {children}
    </button>
  );
}
export function IndiaTime({ seconds = false }: { seconds?: boolean }) {
  const [time, setTime] = useState('');
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: seconds ? '2-digit' : undefined,
    });
    const update = () => setTime(fmt.format(new Date()));
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [seconds]);
  return <span className="local-time">{time} IST</span>;
}
