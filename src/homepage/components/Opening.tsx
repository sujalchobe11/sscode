import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Activity,
  ArrowDown,
  ArrowUpRight,
  Cloud,
  Gauge,
  Globe,
  Layers,
  Menu,
  Plus,
  RotateCcw,
  ScanQrCode,
  Timer,
} from 'lucide-react'
import { clients, navigation, stackLayers, studio } from '../data'
import { prefetchAsset, prefetchWork } from '../lib/images'
import { ProjectButton, usePanel, Wordmark } from '../lib/ui'
import { instrument } from '../mark/motion'

export function Availability() {
  return (
    <span className="availability mono">
      <span>{studio.city}</span>
      <i className="signal" aria-hidden />
      {studio.available}
    </span>
  )
}

export function Header() {
  const show = usePanel()
  const ref = useRef<HTMLElement>(null)
  const progress = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState('')
  useEffect(() => {
    const bar = ref.current!
    const sections = navigation.map(([id]) => document.getElementById(id)!)
    let frame = 0
    let current = ''
    const update = () => {
      frame = 0
      const anchor = Math.max(88, window.innerHeight * 0.3)
      const section = sections.find((s) => {
        if (!s) return false
        const rect = s.getBoundingClientRect()
        return rect.top <= anchor && rect.bottom > anchor
      })
      bar.classList.toggle('compact', window.scrollY > 40)
      if (progress.current) {
        const total = document.documentElement.scrollHeight - window.innerHeight
        progress.current.style.transform = `scaleX(${total > 0 ? Math.min(1, window.scrollY / total) : 0})`
      }
      if (current !== (section?.id ?? '')) {
        current = section?.id ?? ''
        setActive(current)
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return (
    <header className="command" ref={ref}>
      <div className="wrap command-inner">
        <div className="identity">
          <a className="flex" aria-label="SS Code Hub, home" href="#home">
            <Wordmark />
          </a>
          <Availability />
        </div>
        <nav className="links" aria-label="Primary">
          {navigation.map(([id, text]) => (
            <a key={id} aria-current={active === id ? 'location' : undefined} href={`#${id}`}>
              {text}
            </a>
          ))}
        </nav>
        <div className="command-actions">
          <button className="pay-link" onClick={() => show({ kind: 'checkout', advance: true })}>
            <ScanQrCode size={17} aria-hidden />
            Pay Advance
          </button>
          <ProjectButton />
          <button
            className="menu-open"
            aria-label="Open menu"
            aria-haspopup="dialog"
            onClick={() => show({ kind: 'menu' })}
          >
            <Menu size={24} aria-hidden />
          </button>
        </div>
      </div>
      <span ref={progress} className="read-progress" aria-hidden />
    </header>
  )
}

function Assembly({ onInspectService }: { onInspectService: (index: number) => void }) {
  const show = usePanel()
  const reduced = useReducedMotion()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const posterRef = useRef<HTMLImageElement>(null)
  const pinRefs = useRef<(HTMLButtonElement | null)[]>([])
  const engine = useRef<ReturnType<typeof instrument> | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [selected, setSelected] = useState<number | null>(null)
  const stateRef = useRef({ expanded, selected })
  stateRef.current = { expanded, selected }

  useEffect(() => {
    const instance = instrument(canvasRef.current!, posterRef.current, {
      onTap(nearest) {
        const cur = stateRef.current
        if (!cur.expanded) {
          setExpanded(true)
          setSelected(0)
        } else if (nearest !== null) {
          setSelected((prev) => (prev === nearest ? null : nearest))
        } else if (cur.selected !== null) {
          setSelected(null)
        } else {
          setExpanded(false)
        }
      },
      onAnchors(anchors, spreadValue) {
        const box = canvasRef.current
        if (!box) return
        const bw = box.clientWidth
        const bh = box.clientHeight
        const alpha = Math.max(0, Math.min(1, (spreadValue - 0.42) / 0.36))
        for (let i = 0; i < 4; i++) {
          const pin = pinRefs.current[i]
          const a = anchors[i]
          if (!pin || !a) continue
          const showPin = a.visible && alpha > 0.02
          const px = Math.round(a.x * bw)
          const py = Math.round(a.y * bh)
          pin.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -100%)`
          pin.style.opacity = showPin ? alpha.toFixed(3) : '0'
          pin.style.pointerEvents = showPin && alpha > 0.5 ? 'auto' : 'none'
        }
      },
    })
    engine.current = instance
    return () => {
      engine.current = null
      instance.dispose()
    }
  }, [])

  useEffect(() => engine.current?.expand(expanded), [expanded])
  useEffect(() => {
    engine.current?.selectLayer(selected)
    if (selected !== null) {
      prefetchWork(stackLayers[selected].proofId, 'full', 'low')
    }
  }, [selected])

  function pickLayer(index: number) {
    if (selected === index) {
      setSelected(null)
    } else {
      setExpanded(true)
      setSelected(index)
    }
  }

  function toggleExplode() {
    if (expanded) {
      setSelected(null)
      setExpanded(false)
    } else {
      setExpanded(true)
    }
  }

  function resetAll() {
    setSelected(null)
    setExpanded(false)
    engine.current?.reset()
  }

  const activeLayer = selected !== null ? stackLayers[selected] : null

  return (
    <figure
      className="assembly"
      data-expanded={expanded}
      data-focused={selected !== null}
      onPointerEnter={() => prefetchAsset('/mark/parts.webp')}
    >
      <div className="assembly-field">
        {['nw', 'ne', 'sw', 'se'].map((pos) => (
          <Plus key={pos} className={`registration ${pos}`} aria-hidden />
        ))}
        <div className="contact-shadow" />
        <div className="model">
          <img
            ref={posterRef}
            alt={
              expanded
                ? 'The SS Code Hub monogram separated into four engineering layers: Web, Mobile, Cloud Edge and AI'
                : 'The SS Code Hub machined monogram representing a four-layer engineering stack'
            }
            width="1240"
            height="1000"
            src="/mark/assembly.webp"
            srcSet="/mark/assembly-640.webp 640w, /mark/assembly-960.webp 960w, /mark/assembly.webp 1240w"
            sizes="(max-width: 740px) 92vw, (max-width: 1140px) 62vw, 48vw"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
          />
          <canvas
            ref={canvasRef}
            tabIndex={0}
            width={744}
            height={600}
            role="slider"
            aria-label="Rotate the SS Code Hub 4-layer monogram"
            aria-valuemin={0}
            aria-valuemax={359}
            aria-valuenow={0}
            aria-describedby="assembly-info"
          />
          <div className="layer-pins" aria-hidden={!expanded}>
            {stackLayers.map((layer, i) => (
              <button
                key={layer.code}
                ref={(el) => {
                  pinRefs.current[i] = el
                }}
                type="button"
                tabIndex={expanded ? 0 : -1}
                className="layer-pin mono"
                data-active={selected === i}
                aria-label={`Inspect layer ${layer.code}: ${layer.title}`}
                aria-pressed={selected === i}
                onClick={(e) => {
                  e.stopPropagation()
                  pickLayer(i)
                }}
              >
                <span>{layer.code}</span>
                <i aria-hidden />
              </button>
            ))}
          </div>
        </div>
      </div>

      <figcaption className="stack-dock">
        <span id="assembly-info" className="sr-only">
          Four machined modules represent Web, Mobile, Cloud Edge and AI. Drag or use arrow keys to rotate.
          Press Enter to explode the stack, or pick a module below to inspect its stack and open a real
          project.
        </span>
        <div className="stack-bar">
          <div className="stack-tabs" role="group" aria-label="Inspect architecture layer">
            {stackLayers.map((layer, i) => (
              <button
                key={layer.code}
                type="button"
                className="stack-tab"
                aria-pressed={selected === i}
                onPointerEnter={() => prefetchWork(layer.proofId, 'full', 'low')}
                onClick={() => pickLayer(i)}
              >
                <span className="mono">{layer.code}</span>
                <span>{layer.label}</span>
              </button>
            ))}
          </div>
          <div className="model-controls">
            <button
              type="button"
              className="explode-toggle mono"
              onClick={toggleExplode}
              aria-pressed={expanded}
              aria-label={expanded ? 'Assemble stack' : 'Explode stack'}
              title={expanded ? 'Assemble stack' : 'Explode stack'}
            >
              <Layers size={14} aria-hidden />
              <span>{expanded ? 'Assemble' : 'Explode'}</span>
            </button>
            <button
              className="reset-angle"
              type="button"
              aria-label="Reset model"
              title="Reset model"
              onClick={resetAll}
            >
              <RotateCcw size={14} aria-hidden />
            </button>
          </div>
        </div>

        <div className="stack-readout" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {activeLayer ? (
              <motion.div
                key={activeLayer.code}
                className="stack-readout-inner"
                initial={reduced ? false : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="stack-meta">
                  <div className="stack-title-row">
                    <strong>{activeLayer.title}</strong>
                    <span className="mono stack-metric">{activeLayer.metric}</span>
                  </div>
                  <p className="stack-tech">{activeLayer.stack}</p>
                </div>
                <div className="stack-actions">
                  <button
                    type="button"
                    className="stack-link"
                    onClick={() => show({ kind: 'study', id: activeLayer.proofId })}
                  >
                    {activeLayer.proofName} <ArrowUpRight size={14} aria-hidden />
                  </button>
                  <button
                    type="button"
                    className="stack-link stack-link-muted"
                    onClick={() => onInspectService(activeLayer.serviceIndex)}
                  >
                    Scope <ArrowDown size={14} aria-hidden />
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={expanded ? 'open' : 'closed'}
                className="stack-readout-inner stack-readout-idle"
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="stack-prompt">
                  {expanded
                    ? 'Select a layer above or click a pin to inspect its stack and live proof.'
                    : 'Four-layer engineering stack. Drag to orbit or pick a layer to inspect.'}
                </p>
                <button
                  type="button"
                  className="stack-link"
                  onClick={() => {
                    setExpanded(true)
                    setSelected(0)
                  }}
                >
                  Inspect 01 <ArrowUpRight size={14} aria-hidden />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </figcaption>
    </figure>
  )
}

export function Hero({ onInspectService }: { onInspectService: (index: number) => void }) {
  return (
    <section id="hero" aria-label="SS Code Hub studio" className="intro">
      <div className="wrap hero-body">
        <div className="hero-type">
          <p className="locator mono">
            <Globe size={16} strokeWidth={1.5} aria-hidden />
            {studio.location}
          </p>
          <h1 className="brand-title">
            <span>
              SS Code Hub
              <i aria-hidden />
            </span>
            <span className="sr-only">
              {' '}
              — a custom web, Flutter app and AI engineering studio in Chhatrapati Sambhajinagar,
              Maharashtra.
            </span>
          </h1>
          <h2 className="proposition">
            Software engineered for <span className="whitespace-nowrap">sub-second</span> speed and commercial
            scale.
          </h2>
          <p className="summary">
            Turning ambitious business visions into custom web platforms, Flutter apps, and AI
            systems&mdash;zero CMS bloat.
          </p>
          <div className="hero-links">
            <ProjectButton className="action-hot" />
            <a className="text-link" href="#showcase">
              View Showcase <ArrowDown size={18} aria-hidden />
            </a>
          </div>
        </div>
        <Assembly onInspectService={onInspectService} />
      </div>
    </section>
  )
}

const benchmarks = [
  { label: 'Load target', value: '< 1.0s', icon: Gauge },
  { label: 'Lighthouse', value: '90+', icon: Activity },
  { label: 'Uptime', value: '99.99%', note: 'Firebase Edge', icon: Cloud },
  { label: 'Delivery', value: '5\u201310 days', icon: Timer },
]

export function PerformanceTargets() {
  return (
    <dl className="benchmarks wrap" aria-label="Engineering benchmarks">
      {benchmarks.map(({ icon: Glyph, label, value, note }) => (
        <div key={label}>
          <dt className="mono">
            <Glyph aria-hidden strokeWidth={1.55} />
            {label}
          </dt>
          <dd>
            {value} {note && <span>{note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function Clients() {
  const show = usePanel()
  return (
    <section className="clients wrap" aria-labelledby="clients-label">
      <h2 id="clients-label" className="mono">
        Selected clients
      </h2>
      {clients.map((client) => (
        <button
          key={client.project}
          onPointerEnter={() => prefetchWork(client.project, 'full', 'high')}
          onFocus={() => prefetchWork(client.project, 'full', 'high')}
          onClick={() => show({ kind: 'study', id: client.project })}
        >
          {client.name} <ArrowUpRight aria-hidden size={18} />
        </button>
      ))}
    </section>
  )
}
