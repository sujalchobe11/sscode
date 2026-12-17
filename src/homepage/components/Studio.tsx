import { useEffect, useRef, useState } from 'react'
import * as Accordion from '@radix-ui/react-accordion'
import { ArrowRight, ArrowUp, ArrowUpRight, Grid2X2, Plus, Timer, X } from 'lucide-react'
import { careerTracks, founders, navigation, roles, studio, timeline } from '../data'
import { Index, ProjectButton, Reveal, Tracks, usePanel } from '../lib/ui'

function Delivery() {
  const [step, pick] = useState(0)
  return (
    <section aria-labelledby="delivery-heading" className="delivery">
      <div className="flex items-center justify-between gap-5">
        <h3 id="delivery-heading">Delivery timeline</h3>
        <span className="mono inline-flex items-center gap-2">
          <Timer size={17} aria-hidden />
          5&ndash;10 days
        </span>
      </div>
      <div className="steps" role="group" aria-label="Delivery stages">
        {timeline.map(([name], index) => (
          <button
            type="button"
            key={name}
            aria-label={`Step ${index + 1}: ${name}`}
            aria-controls="delivery-step"
            aria-pressed={step === index}
            data-done={index < step}
            onClick={() => pick(index)}
          >
            <span className="mono">0{index + 1}</span>
            <span>{name}</span>
          </button>
        ))}
      </div>
      <div id="delivery-step" className="step-copy" aria-live="polite">
        <p key={step}>
          <strong>{timeline[step][0]}</strong>
          {timeline[step][1]}
        </p>
        <button className="text-link" onClick={() => pick((step + 1) % timeline.length)}>
          {step === timeline.length - 1 ? 'Back to discovery' : 'Next step'}{' '}
          <ArrowRight size={16} aria-hidden />
        </button>
      </div>
    </section>
  )
}

export function Studio() {
  return (
    <section id="about" className="section studio" aria-labelledby="about-heading">
      <div className="wrap">
        <Reveal>
          <Index number="06" text="About SS Code Hub" />
          <div className="founders">
            <div>
              <h2 className="title" id="about-heading">
                The founders
              </h2>
              {founders.map((founder) => (
                <article key={founder.name} className="founder">
                  <h3>
                    {founder.name === 'Kaicen Filler' ? (
                      <a
                        href="https://www.linkedin.com/in/kaicen-filler/"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Kaicen Filler on LinkedIn (opens in a new tab)"
                      >
                        {founder.name} <ArrowUpRight size={17} aria-hidden />
                      </a>
                    ) : (
                      founder.name
                    )}
                  </h3>
                  <p className="founder-title">{founder.role}</p>
                  <p>{founder.bio}</p>
                </article>
              ))}
            </div>
            <figure className="founder-quote">
              <blockquote cite="/about">
                &ldquo;We saw clients paying heavy fees for slow, template-based websites that dragged down
                conversion rates. <span>We founded SS Code Hub on a simple idea: raw performance.</span>
                &rdquo;
              </blockquote>
              <figcaption>
                <picture>
                  <source type="image/avif" srcSet="/work/founder-128.avif" />
                  <img
                    src="/work/founder-128.webp"
                    width="64"
                    height="64"
                    alt="Kaicen Filler"
                    loading="lazy"
                    decoding="async"
                  />
                </picture>
                <div>
                  <strong>Kaicen Filler</strong>
                  <span>Founder, SS Code Hub</span>
                </div>
              </figcaption>
            </figure>
          </div>
        </Reveal>
        <Delivery />
      </div>
    </section>
  )
}

export function Careers() {
  const [track, setTrack] = useState(0)
  const show = usePanel()
  return (
    <section id="careers" className="section bg-plain" aria-labelledby="careers-heading">
      <div className="wrap">
        <Index number="07" text="Talent network" />
        <Tracks
          active={track}
          change={setTrack}
          name="Career tracks"
          items={careerTracks}
          heading={
            <h2 className="title" id="careers-heading">
              Careers
            </h2>
          }
        >
          <Accordion.Root className="opportunities" type="single" defaultValue="0" collapsible>
            {roles.slice(track * 2, track * 2 + 2).map((role, i) => (
              <Accordion.Item key={role.title} value={String(i)} className="role">
                <Accordion.Header>
                  <Accordion.Trigger className="role-trigger">
                    <span>{role.title}</span>
                    <span className="role-type">{role.type}</span>
                    <span className="role-place">{role.place}</span>
                    <Plus size={22} strokeWidth={1.6} aria-hidden />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="fold">
                  <div className="role-spec">
                    <p>{role.mission}</p>
                    <ul>
                      {role.skills.map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                    </ul>
                    <button
                      className="action"
                      onClick={() => show({ kind: 'application', role: track * 2 + i })}
                    >
                      Apply for this role <ArrowUpRight size={17} aria-hidden />
                    </button>
                  </div>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </Tracks>
        <div className="career-actions">
          <button className="text-link" onClick={() => show({ kind: 'application', role: roles.length })}>
            Join the talent network <ArrowUpRight size={17} aria-hidden />
          </button>
          <button className="text-link" onClick={() => show({ kind: 'intern' })}>
            Intern Login <ArrowUpRight size={17} aria-hidden />
          </button>
        </div>
      </div>
    </section>
  )
}

function Inspector() {
  const [enabled, setEnabled] = useState(false)
  const layer = useRef<HTMLDivElement>(null)
  const hint = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        event.repeat ||
        document.querySelector('[role=dialog]')
      )
        return
      if ((event.target as HTMLElement)?.closest?.('input,select,textarea,[contenteditable]')) return
      if (event.key.toLowerCase() === 'g') setEnabled((v) => !v)
      if (event.key === 'Escape') setEnabled(false)
    }
    const update = (event: PointerEvent) => {
      if (!layer.current || !hint.current) return
      layer.current.style.setProperty('--x', `${event.clientX}px`)
      layer.current.style.setProperty('--y', `${event.clientY}px`)
      hint.current.textContent = `X ${Math.round(event.clientX)}  /  Y ${Math.round(event.clientY)}`
    }
    window.addEventListener('keydown', onKey)
    if (enabled) window.addEventListener('pointermove', update)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointermove', update)
    }
  }, [enabled])

  return (
    <>
      <button className="grid-inspector" onClick={() => setEnabled((v) => !v)} aria-pressed={enabled}>
        <Grid2X2 size={14} aria-hidden /> {enabled ? 'Hide grid' : 'Show grid'}
      </button>
      {enabled && (
        <div ref={layer} className="inspector" aria-hidden>
          <div className="wrap">
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
          <span className="mono" ref={hint}>
            12 column grid
          </span>
        </div>
      )}
      {enabled && (
        <button className="end-inspection" onClick={() => setEnabled(false)}>
          <X size={16} aria-hidden /> Close grid
        </button>
      )}
    </>
  )
}

export function Footer() {
  const show = usePanel()
  return (
    <footer data-theme="dark">
      <div className="wrap">
        <div className="footer-top">
          <div>
            <h2>Talk to the founders</h2>
            <ProjectButton className="action-hot" />
          </div>
          <nav aria-label="Footer">
            {([...navigation, ['questions', 'FAQ']] as const).map(([id, label]) => (
              <a key={id} href={`#${id}`}>
                {label}
              </a>
            ))}
          </nav>
          <div className="foot-support">
            <a href={`mailto:${studio.email}`}>{studio.email}</a>
            <a href={studio.whatsapp} target="_blank" rel="noreferrer">
              WhatsApp <ArrowUpRight size={14} aria-hidden />
            </a>
            <button onClick={() => show({ kind: 'checkout', advance: true })}>Pay Advance</button>
            <button onClick={() => show({ kind: 'refunds' })}>Legal / Refunds</button>
          </div>
          <div className="foot-studio">
            <address>{studio.address}</address>
            <a href="https://www.instagram.com/sscodehub" target="_blank" rel="noreferrer">
              Instagram <ArrowUpRight size={14} aria-hidden />
            </a>
            <Inspector />
          </div>
        </div>
        <svg
          className="footer-sign"
          role="img"
          aria-label="SS Code Hub"
          viewBox="0 0 1200 155"
          fill="currentColor"
        >
          <text x="0" y="145" textLength="1194" lengthAdjust="spacingAndGlyphs">
            SS CODE HUB
          </text>
        </svg>
        <div className="foot-end">
          <p>&copy; 2026 SS Code Hub. All Rights Reserved.</p>
          <a href="#home" className="text-link">
            Back to top <ArrowUp size={16} aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  )
}
