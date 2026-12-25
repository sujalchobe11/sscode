import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { work } from '../data'
import { stageLqip, workImages } from '../lib/imageMeta'
import { prefetchWork, warmWorkList, workSrcSet } from '../lib/images'
import { Index, Reveal, usePanel } from '../lib/ui'

const STAGE_SIZES = '(max-width: 740px) 90vw, (max-width: 940px) 46vw, 48vw'
const SCREEN_SIZES = '(max-width: 740px) 52vw, (max-width: 940px) 26vw, 28vw'

// The showcase features a single project: ϑbsi (Obsi AI).
const featured = work.filter((project) => project.id === 'obsi')

function ScreenPicture({ id, title, category, eager }: { id: string; title: string; category: string; eager: boolean }) {
  const meta = workImages[id]
  const avif = workSrcSet(id, 'avif')
  const webp = workSrcSet(id, 'webp')
  return (
    <picture>
      {avif && <source type="image/avif" srcSet={avif} sizes={SCREEN_SIZES} />}
      <source type="image/webp" srcSet={webp} sizes={SCREEN_SIZES} />
      <img
        src={`/work/${id}.webp`}
        width={meta?.w}
        height={meta?.h}
        alt={`${title} interface, ${category}`}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </picture>
  )
}

export function Showcase() {
  const [active, setActive] = useState(0)
  const [near, setNear] = useState(false)
  const [stageReady, setStageReady] = useState(false)
  const [shown, setShown] = useState(featured[0].id)
  const [previous, setPrevious] = useState<string | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const show = usePanel()
  const list = featured
  const current = list[active]

  // Start warming gallery screenshots ~600px before the section scrolls into view.
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: '600px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Sequentially decode thumbnails in idle time so hovering any row is instant.
  useEffect(() => {
    if (!near) return
    return warmWorkList([current.id], 'sm')
  }, [near, current.id])

  // Double-buffer transitions: keep the previous decoded screenshot painted
  // until the incoming one finishes decoding, eliminating any black flash.
  useEffect(() => {
    if (current.id === shown) return
    let cancelled = false
    prefetchWork(current.id, 'sm', 'high').then(() => {
      if (cancelled) return
      setPrevious(shown)
      setShown(current.id)
    })
    return () => {
      cancelled = true
    }
  }, [current.id, shown])

  const shownMeta = workImages[shown]
  const shownProject = featured.find((p) => p.id === shown) ?? current

  return (
    <section ref={sectionRef} className="section showcase" id="showcase" aria-labelledby="work-title">
      <div className="wrap">
        <Reveal>
          <Index text="Project index" number="03" />
          <div className="chapter-heading">
            <h2 id="work-title" className="title">
              Showcase Lab
            </h2>
          </div>
        </Reveal>
        <div className="projects">
          <div className="projection">
            <button
              type="button"
              className="work-stage"
              data-ready={stageReady}
              style={{ backgroundImage: `url(${stageLqip})` }}
              aria-label={`Open ${current.title} case study`}
              onPointerEnter={() => prefetchWork(current.id, 'full', 'high')}
              onClick={() => show({ kind: 'study', id: current.id })}
            >
              <picture className="stage-backdrop">
                <source
                  type="image/avif"
                  srcSet="/work/stage-640.avif 640w, /work/stage-960.avif 960w, /work/stage.avif 1536w"
                  sizes={STAGE_SIZES}
                />
                <source
                  type="image/webp"
                  srcSet="/work/stage-640.webp 640w, /work/stage-960.webp 960w, /work/stage.webp 1536w"
                  sizes={STAGE_SIZES}
                />
                <img
                  width="1536"
                  height="1024"
                  alt={`${current.title}, ${current.category}, shown on a laptop`}
                  src="/work/stage.webp"
                  loading={near ? 'eager' : 'lazy'}
                  decoding="async"
                  onLoad={() => setStageReady(true)}
                  ref={(el) => {
                    if (el && el.complete && el.naturalWidth > 0 && !stageReady) setStageReady(true)
                  }}
                />
              </picture>
              <span
                className="display-glass"
                style={{
                  backgroundColor: shownMeta?.bg ?? '#141513',
                  backgroundImage: shownMeta ? `url(${shownMeta.lqip})` : undefined,
                }}
              >
                {previous && previous !== shown && (
                  <span className="screen-layer screen-prev" aria-hidden>
                    <ScreenPicture
                      id={previous}
                      title={shownProject.title}
                      category={shownProject.category}
                      eager
                    />
                  </span>
                )}
                <span key={shown} className="screen-layer screen-next" onAnimationEnd={() => setPrevious(null)}>
                  <ScreenPicture
                    id={shown}
                    title={shownProject.title}
                    category={shownProject.category}
                    eager={near}
                  />
                </span>
              </span>
            </button>
            <div className="preview-caption">
              <span className="mono" aria-live="polite">
                0{active + 1} / 0{list.length}
                <span className="project-field">&nbsp; &middot; &nbsp;{current.category}</span>
              </span>
              <button
                type="button"
                className="text-link"
                onPointerEnter={() => prefetchWork(current.id, 'full', 'high')}
                onClick={() => show({ kind: 'study', id: current.id })}
              >
                View case study <ArrowUpRight size={17} aria-hidden />
              </button>
            </div>
          </div>
          <ul className="project-list">
            {list.map((project, i) => (
              <li key={project.id} style={{ animationDelay: `${i * 35}ms` }}>
                <button
                  type="button"
                  data-active={active === i}
                  aria-current={active === i ? 'true' : undefined}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse') {
                      setActive(i)
                      prefetchWork(project.id, 'full', 'low')
                    }
                  }}
                  onFocus={() => {
                    setActive(i)
                    prefetchWork(project.id, 'full', 'low')
                  }}
                  onClick={() => {
                    setActive(i)
                    show({ kind: 'study', id: project.id })
                  }}
                >
                  <span className="mono">0{i + 1}</span>
                  {project.title}
                  <ArrowUpRight aria-hidden size={21} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
