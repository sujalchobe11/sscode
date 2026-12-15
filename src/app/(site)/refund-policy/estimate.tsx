'use client';
import { useEffect, useState } from 'react';
import { formatINR } from '@/lib/studio';

export default function Estimate() {
  const [deposit, change] = useState('');
  const [date, pick] = useState('');
  const [now, set] = useState(Date.now);
  useEffect(() => {
    if (!date) return;
    const t = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(t);
  }, [date]);
  const paid = Date.parse(date + (date.length === 16 ? ':00' : '') + '+05:30');
  const deadline = paid + 86400000;
  const valid = /^\d{1,7}(\.\d{1,2})?$/.test(deposit) && Number(deposit) > 0;
  const possible = now <= deadline && now >= paid;
  return (
    <section className="refund-check">
      <h2>Check your window</h2>
      <p className="tiny muted">Local estimate only. This doesn’t submit a request.</p>
      <label className="field">
        Deposit (INR)
        <input
          inputMode="decimal"
          placeholder="Enter the amount paid"
          value={deposit}
          onChange={(e) => change(e.target.value)}
        />
      </label>
      <label className="field">
        Time of deposit (IST)
        <input type="datetime-local" value={date} onChange={(e) => pick(e.target.value)} />
      </label>
      <div aria-live="polite">
        {deposit && !valid ? <p>Enter a positive amount with up to two decimal places.</p> : null}
        {date && (!Number.isFinite(paid) || now < paid) ? (
          <p>Choose a valid time in the past.</p>
        ) : (
          date && (
            <>
              <span className="mono">{possible ? 'Inside the 24-hour window' : 'Window has closed'}</span>
              {valid && (
                <output>{formatINR(possible ? Math.round(Number(deposit) * 50) / 100 : 0, 2)}</output>
              )}
              <p>
                Deadline:{' '}
                {new Date(deadline).toLocaleString('en-IN', {
                  timeZone: 'Asia/Kolkata',
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}{' '}
                IST. Subject to studio verification.
              </p>
            </>
          )
        )}
      </div>
    </section>
  );
}
