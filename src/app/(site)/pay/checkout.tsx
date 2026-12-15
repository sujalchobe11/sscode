'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, ArrowUpRight, Clock3, Download, RotateCw, ScanQrCode } from 'lucide-react';
import QRCode from 'react-qr-code';
import {
  downloadPDF,
  orderNumber,
  payLink,
  receiptInfo,
  upiApps,
  upiQuery,
  type Receipt,
} from '@/lib/billing';
import { formatINR, message, pad, studio, tiers, tracks } from '@/lib/studio';
import { Brand, Fold, More } from '@/ui/common';
import { CopyText, Print } from '@/ui/tools';

function Acknowledgement({ data }: { data: Receipt }) {
  const { fields, values } = receiptInfo(data);
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    head.current?.focus();
    head.current?.scrollIntoView({ block: 'center' });
  }, []);
  const note = [
    'Please verify my UPI transfer to SS Code Hub.',
    ...fields.map(([k, v]) => `${k}: ${v}`),
    `Amount: ${formatINR(data.amount, 2)}`,
  ].join('\n');
  return (
    <div className="ack-wrap wrap">
      <article className="transfer-receipt" id="receipt-sheet">
        <div className="spread">
          <Brand />
          <span className="mono">Direct UPI</span>
        </div>
        <h1 tabIndex={-1} ref={head}>
          Payment receipt
        </h1>
        <strong className="ack-status">
          <Clock3 size={16} />
          Pending verification by SS Code Hub
        </strong>
        {[fields, values].map((group, i) => (
          <dl key={i}>
            {group.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        ))}
        <p>This records a customer-reported transfer. It is not a bank confirmation or tax invoice.</p>
        <a href={`mailto:${studio.email}`}>{studio.email}</a>
      </article>
      <div className="ack-next no-print">
        <div className="mono">Verification required</div>
        <h2>One more step.</h2>
        <p>
          Download this receipt for your records. Send your order details with a screenshot of the completed
          UPI transfer to the studio on WhatsApp.
        </p>
        <a href={message(note)} className="btn hot" target="_blank" rel="noreferrer">
          Share on WhatsApp <ArrowUpRight size={17} />
        </a>
        <div className="row">
          <button type="button" className="text-link" onClick={() => downloadPDF(data)}>
            Download PDF <Download size={16} />
          </button>
          <Print>Print receipt</Print>
        </div>
        <p className="tiny">
          The receipt is created locally and clears when you leave this page. Please don’t pay twice while
          awaiting verification.
        </p>
      </div>
    </div>
  );
}
function PaymentTarget({ query, amount }: { query: string; amount: number }) {
  const [hint, show] = useState('');
  const mobile =
    /Android|iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return (
    <div className="payment-target">
      <div className="upi-qr">
        <QRCode
          level="M"
          value={`upi://pay?${query}`}
          size={183}
          title={`Pay SS Code Hub ${formatINR(amount, 2)} by UPI`}
        />
      </div>
      <div>
        <div className="upi-id">
          <b>{studio.upi}</b>
          <CopyText icon value={studio.upi} label="Copy UPI ID" />
        </div>
        <div className="upi-apps">
          {upiApps.map((app) => (
            <a
              key={app[0]}
              href={payLink(query, app)}
              aria-current={hint === app[0] ? 'true' : undefined}
              onClick={(event) => {
                if (!mobile) {
                  event.preventDefault();
                  show(app[0]);
                }
              }}
            >
              {app[0]}
            </a>
          ))}
        </div>
        <p className="tiny muted" role="status">
          {hint
            ? `Open ${hint === 'Other UPI' ? 'your UPI app' : hint} on your phone, scan the QR and check the amount.`
            : 'Scan from your phone, or choose an app on mobile. Check the amount before paying.'}
        </p>
      </div>
    </div>
  );
}
const duration = 300;
const newSession = () => ({ id: orderNumber(), expires: Date.now() + duration * 1000 });
export default function Checkout({ initial }: { initial?: number }) {
  const [selection, select] = useState(initial ?? 0);
  const [advance, mode] = useState(initial === undefined);
  const [sum, change] = useState('2500');
  const [quote, specify] = useState('');
  const [session, renew] = useState<ReturnType<typeof newSession>>();
  const [seconds, count] = useState(duration);
  const [receipt, save] = useState<Receipt>();
  const [number, phone] = useState('');
  const [ref, utr] = useState('');
  const [errors, report] = useState({ phone: '', ref: '' });
  useEffect(() => {
    // Start the browser-only checkout at first paint, not on the server or in a hidden tab.
    const frame = requestAnimationFrame(() => renew(newSession()));
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!session || receipt) return;
    const check = () => count(Math.max(0, Math.ceil((session.expires - Date.now()) / 1000)));
    check();
    const t = setInterval(check, 500);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', check);
    };
  }, [session, receipt]);
  const tier = tiers[selection % tiers.length];
  const product = advance
    ? 'Custom project'
    : `${tracks[Math.floor(selection / tiers.length)]} / ${tier.name}`;
  const raw = advance ? sum : (tier.price?.toString() ?? quote);
  const amount = /^\d{1,7}(\.\d{1,2})?$/.test(raw) && Number(raw) > 0 ? Number(raw) : 0;
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!session || !amount) return;
    if (Date.now() >= session.expires) {
      count(0);
      return;
    }
    const digits = number.replace(/\D/g, '');
    const mobile = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
    const next = {
      phone: /^[6-9]\d{9}$/.test(mobile) ? '' : 'Enter a 10-digit Indian mobile number.',
      ref: ref && !/^\d{12}$/.test(ref) ? 'Enter a 12-digit UTR or leave this field empty.' : '',
    };
    report(next);
    if (next.phone || next.ref) {
      document.getElementById(next.phone ? 'mobile-number' : 'utr')?.focus();
      return;
    }
    save({
      order: session.id,
      created: new Date(),
      mobile,
      ref,
      amount,
      mode: advance ? 'Custom Advance Deposit' : 'Full Plan Payment',
      product,
    });
  }
  if (receipt) return <Acknowledgement data={receipt} />;
  return (
    <form className="wrap payment-sheet" noValidate onSubmit={submit}>
      <section className="transfer-amount">
        <span className="mono">
          <ScanQrCode size={17} /> Project checkout
        </span>
        <h1>Pay by UPI</h1>
        <p className="muted">
          Use the amount agreed with the studio. For a new project, confirm the scope before you transfer
          funds.
        </p>
        <div className="switch" role="group" aria-label="Payment mode">
          {['Advance deposit', 'Full plan payment'].map((m, i) => (
            <button type="button" key={m} onClick={() => mode(i === 0)} aria-pressed={advance === (i === 0)}>
              {m}
            </button>
          ))}
        </div>
        {advance ? (
          <>
            <label className="field">
              Advance amount (INR)
              <input
                value={sum}
                inputMode="decimal"
                onChange={(e) => change(e.target.value.trim())}
                autoComplete="off"
              />
            </label>
            <div className="sum-presets">
              {[1000, 2500, 5000, 10000].map((v) => (
                <button
                  type="button"
                  key={v}
                  aria-pressed={Number(sum) === v}
                  onClick={() => change(String(v))}
                >
                  {formatINR(v)}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <label className="field">
              Project plan
              <select
                value={selection}
                onChange={(e) => {
                  select(+e.target.value);
                  specify('');
                }}
              >
                {tracks.map((type, j) => (
                  <optgroup key={type} label={type}>
                    {tiers.map((plan, i) => (
                      <option value={i + j * 3} key={plan.name}>
                        {j ? 'App' : 'Web'} · {plan.name} —{' '}
                        {plan.price ? formatINR(plan.price) : 'Custom quote'}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            {!tier.price && (
              <label className="field">
                Agreed quote (INR)
                <input inputMode="decimal" value={quote} onChange={(e) => specify(e.target.value.trim())} />
              </label>
            )}
          </>
        )}
        <div className="due">
          <span>{product}</span>
          <output>{amount ? formatINR(amount, Number.isInteger(amount) ? 0 : 2) : '—'}</output>
        </div>
        <Fold title="Refund & cancellation policy">
          {studio.refund}{' '}
          <a href="/refund-policy" target="_blank" rel="noreferrer">
            View the policy.
          </a>
        </Fold>
        <More href="/plans">Check plan details</More>
      </section>
      <section className="payment-slip">
        <div className="spread">
          <h2>Direct transfer</h2>
          <div className="mono" role="timer" aria-label="Time remaining">
            <Clock3 size={15} />
            {pad(Math.floor(seconds / 60))}:{pad(seconds % 60)}
          </div>
        </div>
        {session && <p className="upi-order">Order ID · {session.id}</p>}
        {seconds === 0 && session ? (
          <div className="payment-error" role="alert">
            <p>
              This five-minute session has expired. If you paid,{' '}
              <a
                href={message(`Please verify my transfer for ${session.id}. I will attach a screenshot.`)}
                target="_blank"
                rel="noreferrer"
              >
                send your screenshot
              </a>{' '}
              instead of paying again.
            </p>
            <button
              type="button"
              className="text-link"
              onClick={() => {
                renew(newSession());
                count(duration);
              }}
            >
              New session <RotateCw size={17} />
            </button>
          </div>
        ) : !amount ? (
          <div className="payment-error" role="status">
            Enter ₹0.01 to ₹99,99,999.99 with up to two decimal places to generate the QR code.
          </div>
        ) : session ? (
          <PaymentTarget amount={amount} query={upiQuery(amount, session.id)} />
        ) : null}
        <div className="payment-fields">
          <label className="field">
            WhatsApp number
            <input
              autoComplete="tel-national"
              type="tel"
              id="mobile-number"
              required
              aria-invalid={!!errors.phone}
              value={number}
              onChange={(e) => {
                phone(e.target.value);
                report({ ...errors, phone: '' });
              }}
            />
            {errors.phone && <span role="alert">{errors.phone}</span>}
          </label>
          <label className="field">
            UTR (optional)
            <input
              autoComplete="off"
              inputMode="numeric"
              id="utr"
              value={ref}
              aria-invalid={!!errors.ref}
              onChange={(e) => {
                utr(e.target.value.replace(/\s/g, ''));
                report({ ...errors, ref: '' });
              }}
            />
            {errors.ref && <span role="alert">{errors.ref}</span>}
          </label>
        </div>
        <button className="btn hot" type="submit" disabled={!amount || !seconds || !session}>
          I’ve completed the payment <ArrowRight size={17} />
        </button>
        <p className="tiny muted">
          Only confirm after paying. Your receipt stays pending until the studio checks your screenshot and
          order ID.
        </p>
      </section>
    </form>
  );
}
