import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, MoveHorizontal, RotateCw } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { services } from '../data'
import { formatINR, Index, Reveal, usePanel } from '../lib/ui'
import { ServiceArt } from './ServiceArt'

const resources = [
  { title: 'Document', cms: [0, 960], edge: [0, 115] },
  { title: 'Styles', cms: [740, 1060], edge: [80, 135] },
  { title: 'Fonts', cms: [1230, 840], edge: [100, 160] },
  { title: 'JavaScript', cms: [1670, 1600], edge: [150, 210] },
  { title: 'CMS plugins', cms: [2260, 2080], edge: [350, 0] },
  { title: 'Images', cms: [2960, 1840], edge: [260, 540] },
]

function Simulator() {
  const [mix, setMix] = useState(100)
  const [run, play] = useState(0)
  const reduced = useReducedMotion()
  const t = mix / 100
  const lerp = (a: number, b: number) => Math.round(a * (1 - t) + b * t)
  const time = lerp(4800, 800)
  const seconds = (time / 1000).toFixed(2)
  const label =
    mix === 100 ? 'SS Code Hub custom code' : mix === 0 ? 'WordPress template' : `${mix}% custom code`

  return (
    <div className="sim" data-theme="dark">
      <div className="flex items-center justify-between gap-4">
        <h3>Load simulator</h3>
        <button className="sim-replay" onClick={() => play((n) => n + 1)}>
          <RotateCw size={14} aria-hidden /> Replay
        </button>
      </div>
      <div className="load-time" aria-live="polite">
        {seconds}
        <small>s</small>
        <span className="mono">{label}</span>
      </div>
      <div className="chart" key={run}>
        <div className="chart-lines" aria-hidden>
          {[0, 1, 2, 3, 4, 5].map((s) => (
            <span key={s}>{s}s</span>
          ))}
          {!!run && !reduced && (
            <motion.div
              className="playhead"
              initial={{ x: 0 }}
              animate={{ x: `${time / 50}%` }}
              transition={{ duration: time / 1000, ease: 'linear' }}
            />
          )}
        </div>
        {resources.map(({ title, cms, edge }) => {
          const ms = lerp(cms[1], edge[1])
          const start = lerp(cms[0], edge[0])
          return (
            <div key={title} className="chart-row">
              <span>{title}</span>
              <span className="block relative">
                <motion.i
                  className={title === 'CMS plugins' ? 'plugin' : ''}
                  style={{ width: `${ms / 50}%`, left: `${start / 50}%` }}
                  initial={!run || reduced ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: ms / 1000, delay: start / 1000, ease: 'linear' }}
                />
              </span>
              <span className="font-mono text-right">{ms ? `${ms}ms` : 'None'}</span>
            </div>
          )
        })}
      </div>
      <div className="sim-readout">
        <div>
          <span>Lighthouse</span>
          <b>
            {lerp(42, 98)}
            <small>/100</small>
          </b>
        </div>
        <div>
          <span>CMS surface</span>
          <b>
            {lerp(27, 0)} <small>{lerp(27, 0) === 1 ? 'plugin' : 'plugins'}</small>
          </b>
        </div>
        <div>
          <span>Base hosting</span>
          <b>
            {formatINR(lerp(1200, 0))}
            <small>/mo</small>
          </b>
        </div>
      </div>
      <div className="mix-control">
        <span className="mix-fill" style={{ transform: `scaleX(${t})` }} />
        <span className="mix-thumb" style={{ left: `calc(16px + (100% - 32px) * ${t})` }}>
          <MoveHorizontal aria-hidden size={18} />
        </span>
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={mix}
          onChange={(e) => {
            setMix(e.currentTarget.valueAsNumber)
            play(0)
          }}
          aria-label="Compare CMS templates and custom architecture"
          aria-valuetext={`${label}, ${seconds} seconds`}
        />
      </div>
      <div className="mix-ends">
        <button
          aria-pressed={mix === 0}
          onClick={() => {
            setMix(0)
            play(0)
          }}
        >
          WordPress template
        </button>
        <button
          aria-pressed={mix === 100}
          onClick={() => {
            setMix(100)
            play(0)
          }}
        >
          SS Code Hub
        </button>
      </div>
    </div>
  )
}

export function Engineering() {
  return (
    <section id="engineering" className="section approach" aria-labelledby="approach-title">
      <div className="wrap approach-layout">
        <Reveal>
          <Index number="01" text="Approach" />
          <h2 id="approach-title" className="title">
            Why custom code?
          </h2>
          <div className="reason">
            <h3>Sub-second Core Web Vitals</h3>
            <p>
              53% of mobile visitors leave when a page takes longer than three seconds to load. We aim for
              under one second and a score of 90+ on Google PageSpeed Insights.
            </p>
          </div>
          <div className="reason">
            <h3>Zero CMS attack surface</h3>
            <p>
              We deploy static sites on the serverless Firebase Hosting CDN. Base hosting costs &#8377;0, with
              99.99% uptime and global DDoS protection. There are no CMS plugins to patch.
            </p>
          </div>
          <div className="reason">
            <h3>Direct founder execution</h3>
            <p>
              Swapnil Shinde and Rushikesh Gavhane build your UI and UX flows, JSON-LD schema for SEO,
              Razorpay and UPI payments, and Google OAuth without pre-made themes.
            </p>
          </div>
        </Reveal>
        <div>
          <Simulator />
          <p className="sim-caption">
            Drag to compare two example builds. The timings, costs and scores are simulated.
          </p>
        </div>
      </div>
    </section>
  )
}

export function Services({
  chosen,
  onChoose,
}: {
  chosen: number
  onChoose: (index: number) => void
}) {
  const [hover, preview] = useState<number | null>(null)
  const index = hover ?? chosen
  const service = services[index]
  const show = usePanel()
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const reduced = useReducedMotion()
  useEffect(() => {
    const reset = () => preview(null)
    window.addEventListener('blur', reset)
    return () => window.removeEventListener('blur', reset)
  }, [])
  function choose(i: number) {
    onChoose(i)
    preview(null)
  }

  return (
    <section data-theme="dark" id="services" className="section services" aria-labelledby="services-title">
      <div className="wrap service-layout" onMouseLeave={() => preview(null)}>
        <div>
          <Index number="02" text="Capabilities" />
          <h2 className="title" id="services-title">
            Our services
          </h2>
          <div className="service-index" role="tablist" aria-label="Services" aria-orientation="vertical">
            {services.map(({ name }, i) => (
              <button
                key={name}
                role="tab"
                id={`service-${i}`}
                aria-controls={`offer-${i}`}
                aria-selected={index === i}
                tabIndex={index === i ? 0 : -1}
                ref={(el) => {
                  refs.current[i] = el
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') preview(i)
                }}
                onClick={() => choose(i)}
                onFocus={() => choose(i)}
                onKeyDown={(e) => {
                  const next = {
                    ArrowDown: (i + 1) % services.length,
                    ArrowUp: (i + services.length - 1) % services.length,
                    End: services.length - 1,
                    Home: 0,
                  }[e.key]
                  if (next === undefined) return
                  e.preventDefault()
                  refs.current[next]?.focus()
                }}
              >
                <span className="mono">0{i + 1}</span>
                <span>{name}</span>
                <ArrowRight aria-hidden size={22} />
              </button>
            ))}
          </div>
        </div>
        <div className="service-detail">
          <ServiceArt active={index} />
          {services.map(({ name }, i) => (
            <div
              id={`offer-${i}`}
              key={name}
              hidden={index !== i}
              role="tabpanel"
              aria-labelledby={`service-${i}`}
            >
              {index === i && (
                <motion.div
                  initial={reduced ? false : { y: 8, opacity: 0.45 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.28 }}
                >
                  <ul>
                    {service.details.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  <button className="text-link" onClick={() => show({ kind: 'brief', service: index })}>
                    Discuss {service.short.replace(/^(Web|Business)/, (word) => word.toLowerCase())}{' '}
                    <ArrowUpRight size={18} aria-hidden />
                  </button>
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
