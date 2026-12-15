import { useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, ScanQrCode } from 'lucide-react'
import { motion } from 'framer-motion'
import { areas, comparison, offerings, shares, tiers, tracks } from '../data'
import { formatINR, Index, Reveal, Tracks, usePanel } from '../lib/ui'

type AllocatorProps = { tier: number; app: boolean }

function Allocator({ tier, app }: AllocatorProps) {
  const [pinned, pin] = useState<number | null>(null)
  const [hovered, inspect] = useState<number | null>(null)
  const selected = hovered ?? pinned
  const weights = shares[Number(app)][tier]
  const plan = tiers[tier]
  const value = plan.price && selected !== null ? (plan.price * weights[selected]) / 100 : null

  return (
    <div className="allocation">
      <div className="allocation-head">
        <h3>Feature value allocation</h3>
        <output className="mono">
          {value ? formatINR(value, 2) : `${selected !== null ? weights[selected] : 100}%`}
        </output>
      </div>
      <div className="allocation-bars" aria-hidden>
        {weights.map((part, i) => (
          <motion.div
            key={areas[i]}
            className="bar-tone"
            data-lit={selected === i}
            onMouseEnter={() => inspect(i)}
            onMouseLeave={() => inspect(null)}
            initial={false}
            animate={{ width: `${part}%` }}
            transition={{ type: 'spring', damping: 28, stiffness: 270 }}
          />
        ))}
      </div>
      <ul>
        {areas.map((label, i) => (
          <li key={label}>
            <button
              type="button"
              aria-pressed={pinned === i}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') inspect(i)
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') inspect(null)
              }}
              onClick={() => pin(pinned === i ? null : i)}
            >
              <span className="bar-tone" data-lit={selected === i} />
              {label}
              <span>{weights[i]}%</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="allocation-note" aria-live="polite">
        {plan.name} {app ? 'app' : 'web'} plan &middot;{' '}
        {selected !== null
          ? `${areas[selected]}: ${weights[selected]}%`
          : '100% of scope. Select an area to inspect it.'}
      </p>
    </div>
  )
}

function Matrix({ app, tier, select }: { app: boolean; tier: number; select: (i: number) => void }) {
  return (
    <div className="matrix">
      <h3>Compare plans</h3>
      <table>
        <caption className="sr-only">{app ? 'App' : 'Web'} development features by tier</caption>
        <thead>
          <tr>
            <th scope="col">Feature</th>
            {tiers.map((plan, i) => (
              <th key={plan.name} scope="col">
                <button type="button" onClick={() => select(i)} aria-pressed={tier === i}>
                  {plan.name}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {comparison(app).map(([label, ...row]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {row.map((value, i) => (
                <td key={i} data-active={i === tier}>
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Plans() {
  const [track, setTrack] = useState(0)
  const [tier, select] = useState(1)
  const plan = tiers[tier]
  const app = track === 1
  const show = usePanel()

  return (
    <section id="plans" className="section plans" aria-labelledby="plans-title">
      <div className="wrap">
        <Index number="04" text="Pricing" />
        <Tracks
          name="Development track"
          items={tracks}
          active={track}
          change={setTrack}
          heading={
            <h2 className="title" id="plans-title">
              Our plans
            </h2>
          }
        >
          <div className="plan-builder">
            <div className="tiers" role="group" aria-label="Inspect a plan">
              {tiers.map(({ name, audience, price }, i) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={tier === i}
                  aria-controls="tier-details"
                  onClick={() => select(i)}
                >
                  <span className="tier-details">
                    <span className="tier-name">
                      {name}
                      {i === 1 && <span className="mono">Featured</span>}
                    </span>
                    <span className="tier-for">{audience}</span>
                  </span>
                  <span className="tier-price">{price ? formatINR(price) : 'Custom Quote'}</span>
                  <ArrowRight aria-hidden size={20} />
                </button>
              ))}
            </div>
            <div className="included" id="tier-details" aria-live="polite">
              <div className="plan-copy" key={plan.name}>
                <h3>
                  {plan.name} {app ? 'app' : 'web'} plan
                </h3>
                <ul>
                  {offerings(app)[tier].map((feature) => (
                    <li key={feature}>
                      <Check size={16} aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="plan-actions">
                <button
                  type="button"
                  className="action"
                  onClick={() =>
                    show(
                      plan.price
                        ? { kind: 'checkout', tier, app }
                        : { kind: 'brief', quote: true, service: track },
                    )
                  }
                >
                  {plan.price ? `Start ${plan.name}` : 'Request a quote'}{' '}
                  <ArrowUpRight size={17} aria-hidden />
                </button>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => show({ kind: 'checkout', tier, app, advance: true })}
                >
                  <ScanQrCode size={17} aria-hidden />
                  Pay Advance
                </button>
              </div>
            </div>
          </div>
          <Reveal className="plan-instruments">
            <Allocator app={app} tier={tier} />
            <Matrix app={app} tier={tier} select={select} />
          </Reveal>
        </Tracks>
      </div>
    </section>
  )
}
