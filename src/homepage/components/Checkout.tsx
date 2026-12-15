import { memo, useEffect, useMemo, useState, type FormEvent } from 'react'
import * as Accordion from '@radix-ui/react-accordion'
import QRCode from 'react-qr-code'
import { ArrowRight, ArrowUpRight, ChevronDown, Clock3, Download, Printer, RotateCw } from 'lucide-react'
import { studio, tiers, tracks } from '../data'
import {
  downloadPDF,
  orderNumber,
  payLink,
  receiptInfo,
  upiApps,
  upiQuery,
  type Receipt,
} from '../lib/billing'
import { focusStep, formatINR, Tracks, Wordmark, type Panel } from '../lib/ui'
import { CopyButton } from './Contact'

const modes = ['Full Plan Payment', 'Custom Advance Deposit']
const presets = [1000, 2500, 5000, 10000]
const duration = 300
const session = () => ({ id: orderNumber(), expires: Date.now() + duration * 1000 })

function PaymentReceipt({ receipt }: { receipt: Receipt }) {
  const { fields, values } = receiptInfo(receipt)
  const note = [
    'Please verify my UPI transfer to SS Code Hub.',
    ...fields.map(([k, v]) => `${k}: ${v}`),
    `Amount: ${formatINR(receipt.amount, 2)}`,
  ].join('\n')
  return (
    <div className="drawer-pad receipt-wrap">
      <article className="receipt-sheet" id="receipt-sheet">
        <div className="receipt-top">
          <Wordmark />
          <span className="mono">Direct UPI</span>
        </div>
        <h2 tabIndex={-1} ref={focusStep}>
          Payment receipt
        </h2>
        <p className="receipt-status">
          <i className="signal" />
          Pending verification by SS Code Hub
        </p>
        <dl>
          {fields.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <dl className="totals">
          {values.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p>This records a customer-reported transfer, not a bank confirmation or tax invoice.</p>
        <a href={`mailto:${studio.email}`}>{studio.email}</a>
      </article>
      <div className="sheet-actions">
        <button type="button" className="action action-outline" onClick={() => downloadPDF(receipt)}>
          Download PDF <Download size={16} aria-hidden />
        </button>
        <button type="button" className="action action-outline" onClick={() => window.print()}>
          Print <Printer size={16} aria-hidden />
        </button>
      </div>
      <p className="whatsapp-note">
        Send your order details and attach the UPI payment screenshot on WhatsApp so the studio can verify the
        transfer.
      </p>
      <a
        className="action primary-submit"
        href={`${studio.whatsapp}?text=${encodeURIComponent(note)}`}
        target="_blank"
        rel="noreferrer"
      >
        Share on WhatsApp <ArrowUpRight size={18} aria-hidden />
      </a>
    </div>
  )
}

const PaymentCode = memo(function PaymentCode({ query, amount }: { query: string; amount: number }) {
  const [scan, setScan] = useState('')
  const isMobile =
    /Android|iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  return (
    <div className="transfer">
      <div className="qr">
        <QRCode
          level="M"
          value={`upi://pay?${query}`}
          size={168}
          title={`Pay SS Code Hub ${formatINR(amount, 2)} by UPI`}
        />
      </div>
      <div className="payment-options">
        <div className="pay-id">
          <strong>{studio.upi}</strong>
          <CopyButton text={studio.upi} label="Copy ID" />
        </div>
        <div className="pay-apps" aria-label="UPI apps">
          {upiApps.map((app) => (
            <a
              key={app[0]}
              href={payLink(query, app)}
              aria-current={scan === app[0] ? 'true' : undefined}
              onClick={(e) => {
                if (!isMobile) {
                  e.preventDefault()
                  setScan(app[0])
                }
              }}
            >
              {app[0]}
            </a>
          ))}
        </div>
        <p aria-live="polite">
          {scan
            ? `Open ${scan === 'Other UPI' ? 'your UPI app' : scan} on your phone, scan this QR and check the amount before paying.`
            : 'Scan the code with your phone or choose an app on mobile.'}
        </p>
      </div>
    </div>
  )
})

function normalizePhone(s: string) {
  const digits = s.replace(/\D/g, '')
  if (s.trim().startsWith('+91') || (digits.length === 12 && digits.startsWith('91'))) return digits.slice(2)
  return digits
}

export function Checkout({ panel }: { panel: Extract<Panel, { kind: 'checkout' }> }) {
  const [mode, changeMode] = useState(panel.advance ? 1 : 0)
  const [selection, select] = useState((panel.tier ?? 0) + (panel.app ? tiers.length : 0))
  const [preset, setPreset] = useState<number | null>(2500)
  const [custom, setCustom] = useState('')
  const [agreed, setAgreed] = useState('')
  const [active, renew] = useState(session)
  const [seconds, count] = useState(duration)
  const [utr, setUtr] = useState('')
  const [mobile, setMobile] = useState('')
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const [errors, validate] = useState({ mobile: '', utr: '' })

  const plan = tiers[selection % tiers.length]
  const track = tracks[Math.floor(selection / tiers.length)]
  const advance = mode === 1
  const product = advance && panel.tier === undefined ? 'Custom project' : `${track} / ${plan.name}`
  const rawAmount = advance ? (preset?.toString() ?? custom) : (plan.price?.toString() ?? agreed)
  const valid = /^\d{1,7}(?:\.\d{1,2})?$/.test(rawAmount) && Number(rawAmount) > 0
  const amount = valid ? Number(rawAmount) : 0
  const query = useMemo(() => upiQuery(amount, active.id), [amount, active.id])
  const expired = seconds === 0
  const timer = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

  useEffect(() => {
    if (receipt) return
    const update = () => count(Math.max(0, Math.ceil((active.expires - Date.now()) / 1000)))
    update()
    const interval = setInterval(update, 500)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', update)
    }
  }, [active, receipt])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!valid || !amount) return
    if (Date.now() >= active.expires) return count(0)
    const invalid = {
      mobile: /^[6-9]\d{9}$/.test(mobile) ? '' : 'Enter a 10-digit Indian mobile number.',
      utr: utr && !/^\d{12}$/.test(utr) ? 'Enter all 12 digits or leave this empty.' : '',
    }
    validate(invalid)
    if (invalid.mobile || invalid.utr) {
      document.getElementById(invalid.mobile ? 'mobile-number' : 'utr')?.focus()
      return
    }
    setReceipt({
      order: active.id,
      created: new Date(),
      product,
      mode: modes[mode],
      mobile,
      ref: utr,
      amount,
    })
  }

  if (receipt) return <PaymentReceipt receipt={receipt} />
  return (
    <form className="drawer-pad checkout" onSubmit={submit} noValidate>
      <div className="pay-title">
        <h2 className="sheet-title">Pay by UPI</h2>
        <span className="mono" role="timer" aria-label="Time remaining">
          <Clock3 size={16} aria-hidden />
          {timer}
        </span>
      </div>
      <Tracks name="Payment mode" items={modes} active={mode} change={changeMode}>
        {advance ? (
          <fieldset className="amount-options">
            <legend>Advance amount (INR)</legend>
            <div>
              {presets.map((value) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={value === preset}
                  onClick={() => {
                    setPreset(value)
                    setCustom('')
                  }}
                >
                  {formatINR(value)}
                </button>
              ))}
              <input
                className="field"
                inputMode="decimal"
                aria-label="Custom advance amount (INR)"
                placeholder="Custom INR"
                value={custom}
                onChange={(e) => {
                  setCustom(e.target.value)
                  setPreset(null)
                }}
              />
            </div>
          </fieldset>
        ) : (
          <div className="pay-plan">
            <label>
              Project plan
              <select
                className="field"
                value={selection}
                onChange={(e) => {
                  select(Number(e.target.value))
                  setAgreed('')
                }}
              >
                {tracks.map((type, j) => (
                  <optgroup label={type} key={type}>
                    {tiers.map((p, i) => (
                      <option key={p.name} value={j * tiers.length + i}>
                        {j ? 'App' : 'Web'} / {p.name} &middot;{' '}
                        {p.price ? formatINR(p.price) : 'Custom Quote'}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            {!plan.price && (
              <label>
                Agreed amount (INR)
                <input
                  className="field"
                  inputMode="decimal"
                  placeholder="Agreed quote"
                  value={agreed}
                  onChange={(e) => setAgreed(e.target.value)}
                />
              </label>
            )}
          </div>
        )}
      </Tracks>
      <div className="pay-sum">
        <span>{product}</span>
        <output>{amount ? formatINR(amount, Number.isInteger(amount) ? 0 : 2) : '-'}</output>
      </div>
      {expired ? (
        <div className="pay-empty">
          <p role="alert">This five-minute session has expired.</p>
          <p className="mt-2">
            Already paid?{' '}
            <a
              className="underline underline-offset-4"
              href={`${studio.whatsapp}?text=${encodeURIComponent(`Please check my transfer for order ${active.id}. I will attach the UPI screenshot.`)}`}
              rel="noreferrer"
              target="_blank"
            >
              Send your screenshot for verification
            </a>{' '}
            instead of paying again.
          </p>
          <button
            type="button"
            className="text-link"
            onClick={() => {
              renew(session())
              count(duration)
            }}
          >
            Start a new session <RotateCw size={15} aria-hidden />
          </button>
        </div>
      ) : valid ? (
        <PaymentCode query={query} amount={amount} />
      ) : (
        <p className="pay-empty" role="status">
          Enter an amount between &#8377;0.01 and &#8377;99,99,999.99 with up to two decimal places to
          generate a QR code.
        </p>
      )}
      <div className="transfer-info">
        <label>
          WhatsApp for updates
          <span className="phone-field">
            <span>+91</span>
            <input
              id="mobile-number"
              className="field"
              type="tel"
              required
              autoComplete="tel-national"
              inputMode="tel"
              placeholder="10-digit number"
              value={mobile}
              onChange={(e) => {
                setMobile(normalizePhone(e.target.value))
                validate({ ...errors, mobile: '' })
              }}
              aria-invalid={!!errors.mobile}
              aria-describedby={errors.mobile ? 'mobile-error' : undefined}
            />
          </span>
          {errors.mobile && (
            <span role="alert" id="mobile-error" className="message-error">
              {errors.mobile}
            </span>
          )}
        </label>
        <label>
          UTR / Reference <span>(optional)</span>
          <input
            id="utr"
            className="field"
            inputMode="numeric"
            autoComplete="off"
            placeholder="12-digit UTR"
            value={utr}
            onChange={(e) => {
              setUtr(e.target.value.replace(/\s/g, ''))
              validate({ ...errors, utr: '' })
            }}
            aria-invalid={!!errors.utr}
            aria-describedby={errors.utr ? 'utr-error' : undefined}
          />
          {errors.utr && (
            <span role="alert" id="utr-error" className="message-error">
              {errors.utr}
            </span>
          )}
        </label>
      </div>
      <Accordion.Root type="single" collapsible className="policy">
        <Accordion.Item value="cancellation">
          <Accordion.Header>
            <Accordion.Trigger>
              Refund &amp; cancellation policy <ChevronDown size={16} aria-hidden />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="fold">
            <p>{studio.refund}</p>
          </Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
      <button type="submit" className="action primary-submit" disabled={expired || !valid}>
        I've completed the payment <ArrowRight size={18} aria-hidden />
      </button>
      <p className="form-hint">
        Confirm only after paying. You can download a receipt and send your payment screenshot to the studio
        for manual verification.
      </p>
    </form>
  )
}
