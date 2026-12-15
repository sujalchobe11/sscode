import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, Maximize2 } from 'lucide-react'
import { projects, studio, studioLink } from '../data'
import { workImages } from '../lib/imageMeta'
import { prefetchWork, workSrcSet } from '../lib/images'
import { usePanel } from '../lib/ui'
import { CopyButton } from './Contact'

function GradeCalculator() {
  const [mode, setMode] = useState('CGPA')
  const [input, set] = useState('8.25')
  const grade = Number(input)
  const valid = Boolean(input) && Number.isFinite(grade) && grade >= 0 && grade <= 10
  const percentage = ((grade - 0.75) * 10).toFixed(2)
  const result = `${mode} ${grade.toFixed(2)} = ${percentage}% (DBATU CBCS)`
  return (
    <div className="calculator" data-theme="dark">
      <div className="calc-head">
        <h3>Grade converter</h3>
        <div role="group" aria-label="Grade type">
          {['CGPA', 'SGPA'].map((label) => (
            <button type="button" key={label} aria-pressed={mode === label} onClick={() => setMode(label)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="calc-values">
        <label htmlFor="grade-input">
          <span>{mode} out of 10</span>
          <input
            id="grade-input"
            type="number"
            min="0"
            max="10"
            step="0.01"
            inputMode="decimal"
            value={input}
            onChange={(e) => set(e.target.value)}
            aria-invalid={!valid}
            aria-describedby="calc-note"
          />
        </label>
        <ArrowRight aria-hidden size={19} />
        <div>
          <span>Percentage</span>
          <output htmlFor="grade-input" aria-live="polite">
            {valid ? `${percentage}%` : '-'}
          </output>
        </div>
      </div>
      <input
        className="grade-range"
        type="range"
        min="0"
        max="10"
        step="0.01"
        value={valid ? grade : 0}
        aria-label={`Adjust ${mode}`}
        onChange={(e) => set(e.target.valueAsNumber.toFixed(2))}
      />
      <div className="calc-foot">
        <p id="calc-note">{!valid ? 'Enter a grade from 0 to 10.' : `(${mode} - 0.75) \u00d7 10`}</p>
        {valid && <CopyButton key={result} text={result} label="Copy result" />}
      </div>
      {valid && grade < 0.75 && (
        <p className="mt-2 text-sm text-silver">
          This input produces a negative value under the university formula. Check the grade on your
          transcript.
        </p>
      )}
    </div>
  )
}

export function CaseStudy({ id }: { id: string }) {
  const show = usePanel()
  const i = projects.findIndex((project) => project.id === id)
  const project = projects[i]
  const next = projects[(i + 1) % projects.length]
  const src = `/work/${project.id}.webp`
  const meta = workImages[project.id]
  const avif = workSrcSet(project.id, 'avif')
  const webp = workSrcSet(project.id, 'webp')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setLoaded(false)
    prefetchWork(next.id, 'full', 'low')
  }, [id, next.id])

  return (
    <article className="drawer-pad study">
      <p className="mono text-muted mb-4">{project.category}</p>
      <h2 className="sheet-title">{project.title}</h2>
      <p className="sheet-lead">{project.brief}</p>
      {project.url &&
        (() => {
          const url = studioLink(project.url);
          const external = /^https?:\/\//i.test(url ?? '');
          return (
            <a
              className="text-link"
              href={url}
              target={external ? '_blank' : undefined}
              rel={external ? 'noreferrer' : undefined}
            >
              {project.linkText ?? 'View live project'} <ArrowUpRight size={18} aria-hidden />
            </a>
          );
        })()}
      {id === 'dbatu' && <GradeCalculator />}
      {id === 'alpha' && (
        <p className="recognition">
          <i className="signal" />
          3rd Prize, IGNITE EXPO 2K26
        </p>
      )}
      <a
        href={src}
        target="_blank"
        rel="noreferrer"
        className="study-image"
        data-loaded={loaded}
        style={meta ? { backgroundColor: meta.bg } : undefined}
        aria-label="Open full size screenshot"
      >
        {meta && (
          <span
            className="study-lqip"
            aria-hidden
            style={{ backgroundImage: `url(${meta.lqip})` }}
          />
        )}
        <picture>
          {avif && <source type="image/avif" srcSet={avif} sizes="(max-width: 740px) 90vw, 640px" />}
          <source type="image/webp" srcSet={webp} sizes="(max-width: 740px) 90vw, 640px" />
          <img
            src={src}
            width={meta?.w}
            height={meta?.h}
            alt={`${project.title} screenshot`}
            loading="eager"
            decoding="async"
            onLoad={() => setLoaded(true)}
            ref={(el) => {
              if (el && el.complete && el.naturalWidth > 0 && !loaded) setLoaded(true)
            }}
          />
        </picture>
        <Maximize2 aria-hidden size={16} />
      </a>
      <div className="study-text">
        <h3>Architecture</h3>
        <p>{project.architecture}</p>
        <h3>Technology stack</h3>
        <p className="font-mono text-sm">{project.tools.join(' / ')}</p>
        <h3>Impact</h3>
        <p>{project.impact}</p>
        {project.source &&
          (() => {
            const source = studioLink(project.source);
            const external = /^https?:\/\//i.test(source ?? '');
            return (
              <a
                className="source-link"
                href={source}
                target={external ? '_blank' : undefined}
                rel={external ? 'noreferrer' : undefined}
              >
                {source?.startsWith('/') ? 'Studio report' : 'Founder portfolio'}{' '}
                <ArrowUpRight size={14} aria-hidden />
              </a>
            );
          })()}
      </div>
      <button
        className="action primary-submit"
        onClick={() => show({ kind: 'brief', reference: project.title, service: project.service })}
      >
        Discuss a similar project <ArrowUpRight size={17} aria-hidden />
      </button>
      <button className="next-study" type="button" onClick={() => show({ kind: 'study', id: next.id })}>
        <span>
          <span className="mono">Next case study</span>
          {next.title}
        </span>
        <ArrowRight aria-hidden size={21} />
      </button>
    </article>
  )
}

export function Refunds() {
  return (
    <div className="drawer-pad legal">
      <h2 className="sheet-title">Refunds &amp; cancellations</h2>
      <p className="sheet-lead">{studio.refund}</p>
      <div className="study-text">
        <h3>How to cancel</h3>
        <p>
          Email {studio.email} with the order ID shown on your receipt. Include your UPI reference if
          available so the founders can locate the transfer.
        </p>
        <h3>Payment verification</h3>
        <p>
          For direct UPI payments, send your order ID and a payment screenshot on WhatsApp. The studio
          verifies the transfer before confirming the booking. Keep your PIN and verification codes private.
        </p>
      </div>
      <div className="sheet-actions mt-9">
        <a className="action" href={`mailto:${studio.email}?subject=Deposit%20cancellation`}>
          Email support <ArrowUpRight size={18} aria-hidden />
        </a>
        <a className="text-link" href="/privacy">
          Privacy policy <ArrowUpRight size={16} aria-hidden />
        </a>
      </div>
    </div>
  )
}
