import { useCallback, useRef, useState, type ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { ArrowUpRight, X } from 'lucide-react'
import { navigation, projects, studio } from '../data'
import { PanelContext, ProjectButton, usePanel, Wordmark, type Panel } from '../lib/ui'
import { Availability } from './Opening'
import { CaseStudy, Refunds } from './CaseStudy'
import { Contact, InternAccess } from './Contact'
import { Checkout } from './Checkout'

const titles = {
  menu: 'Menu',
  study: 'Technical case study',
  checkout: 'Project checkout',
  brief: 'New project',
  application: 'Application',
  intern: 'Intern portal',
  refunds: 'Legal & billing',
}

function MenuScreen({ go }: { go: (target: string) => void }) {
  const show = usePanel()
  return (
    <div className="mobile-links drawer-pad">
      <Availability />
      <nav aria-label="Mobile">
        {navigation.map(([id, name]) => (
          <a
            key={id}
            href={`#${id}`}
            onClick={(e) => {
              e.preventDefault()
              go(id)
            }}
          >
            {name}
            <ArrowUpRight aria-hidden size={21} />
          </a>
        ))}
      </nav>
      <a href={`mailto:${studio.email}`}>{studio.email}</a>
      <div className="sheet-actions">
        <button
          type="button"
          className="action action-outline"
          onClick={() => show({ kind: 'checkout', advance: true })}
        >
          Pay Advance
        </button>
        <ProjectButton />
      </div>
    </div>
  )
}

function Screen({ panel, go }: { panel: Panel; go: (id: string) => void }) {
  switch (panel.kind) {
    case 'menu':
      return <MenuScreen go={go} />
    case 'study':
      return <CaseStudy id={panel.id} />
    case 'checkout':
      return <Checkout panel={panel} />
    case 'brief':
    case 'application':
      return <Contact panel={panel} />
    case 'intern':
      return <InternAccess />
    case 'refunds':
      return <Refunds />
  }
}

// One dialog owns the focus trap, including when a case study leads to
// a brief. Keep the last screen mounted until its exit animation finishes.
export function Panels({ children }: { children: ReactNode }) {
  const [panel, setPanel] = useState<Panel>({ kind: 'menu' })
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLElement | null>(null)
  const goTo = useRef('')
  const close = useRef<HTMLButtonElement>(null)
  const show = useCallback((next: Panel | null) => {
    if (next) {
      if (!document.querySelector('[role=dialog]'))
        trigger.current = document.activeElement as HTMLElement | null
      else close.current?.focus({ preventScroll: true })
      setPanel(next)
    }
    setOpen(Boolean(next))
  }, [])
  const title = titles[panel.kind]
  const study = panel.kind === 'study' ? projects.find((p) => p.id === panel.id) : null

  return (
    <PanelContext.Provider value={show}>
      {children}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="sheet-overlay" />
          <Dialog.Content
            className={`sheet sheet-${panel.kind}`}
            aria-describedby={undefined}
            onCloseAutoFocus={(event) => {
              event.preventDefault()
              if (goTo.current) {
                const section = document.getElementById(goTo.current)
                history.pushState(null, '', `#${goTo.current}`)
                section?.setAttribute('tabindex', '-1')
                section?.focus({ preventScroll: true })
                section?.scrollIntoView()
                goTo.current = ''
              } else trigger.current?.focus({ preventScroll: true })
            }}
          >
            <div className="sheet-head">
              {panel.kind === 'menu' && <Wordmark />}
              <Dialog.Title asChild>
                <div className={panel.kind === 'menu' ? 'sr-only' : 'mono'}>
                  {title}
                  {study && <span className="sr-only">: {study.title}</span>}
                </div>
              </Dialog.Title>
              <Dialog.Close ref={close} className="sheet-close" aria-label="Close">
                <X aria-hidden size={20} strokeWidth={1.6} />
              </Dialog.Close>
            </div>
            <div key={study?.id ?? panel.kind} className="sheet-scroll">
              <Screen
                panel={panel}
                go={(id) => {
                  goTo.current = id
                  setOpen(false)
                }}
              />
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </PanelContext.Provider>
  )
}
