import { useState } from 'react'
import { ArrowUpRight, Maximize2 } from 'lucide-react'
import { projects, studio, studioLink } from '../data'
import { workImages } from '../lib/imageMeta'
import { workSrcSet } from '../lib/images'
import { usePanel } from '../lib/ui'

export function CaseStudy({ id }: { id: string }) {
  const show = usePanel()
  const project =
    projects.find((entry) => entry.id === id) ?? projects.find((entry) => entry.id === 'obsi') ?? projects[0]
  const src = `/work/${project.id}.webp`
  const meta = workImages[project.id]
  const avif = workSrcSet(project.id, 'avif')
  const webp = workSrcSet(project.id, 'webp')
  const [loaded, setLoaded] = useState(false)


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
