import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, Mail, MessageCircle } from 'lucide-react'
import { roles, services, studio } from '../data'
import { focusStep, type Panel } from '../lib/ui'

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'error'>('idle')
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setState('ok')
    } catch {
      const temp = document.createElement('textarea')
      temp.value = text
      temp.style.position = 'fixed'
      temp.style.opacity = '0'
      const focused = document.activeElement as HTMLElement | null
      const parent = document.querySelector('[role=dialog]') ?? document.body
      parent.append(temp)
      temp.select()
      try {
        setState(document.execCommand('copy') ? 'ok' : 'error')
      } catch {
        setState('error')
      }
      temp.remove()
      focused?.focus({ preventScroll: true })
    }
    window.setTimeout(() => setState('idle'), 2200)
  }
  return (
    <button className="copy-button" type="button" onClick={copy} aria-live="polite">
      {state === 'ok' ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
      {state === 'ok' ? 'Copied' : state === 'error' ? 'Select text to copy' : label}
    </button>
  )
}

type ContactPanel = Extract<Panel, { kind: 'brief' | 'application' }>
const budgets = [
  'To be decided',
  'Under \u20b910,000',
  '\u20b910,000 to \u20b925,000',
  '\u20b925,000 to \u20b975,000',
  'Over \u20b975,000',
]
const deadlines = ['Flexible', 'As soon as possible', 'Within two weeks', 'This month', 'In 1 to 2 months']

export function Contact({ panel }: { panel: ContactPanel }) {
  const applying = panel.kind === 'application'
  const positions = [...roles.map((role) => role.title), 'General talent network']
  const offerings = [...services.map((service) => service.short), 'I need advice']
  const [ready, review] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [link, setLink] = useState('')
  const [budget, setBudget] = useState(panel.kind === 'brief' && panel.quote ? 'Custom quote' : budgets[0])
  const [deadline, setDeadline] = useState(deadlines[0])
  const [body, setBody] = useState(
    panel.kind === 'brief' && panel.reference
      ? `I'd like to discuss a project similar to ${panel.reference}. `
      : '',
  )
  const [topic, setTopic] = useState(applying ? positions[panel.role] : offerings[panel.service ?? 0])
  const [error, setError] = useState('')
  const title = applying ? 'Job application' : panel.quote ? 'Request a quote' : 'Start a project'
  const subject = `${applying ? 'Application' : 'Project enquiry'}: ${topic}`
  const note = [
    subject,
    '',
    `Name: ${name.trim()}`,
    `Email: ${email.trim()}`,
    phone ? `Phone: ${phone}` : null,
    applying ? (link ? `Portfolio: ${link}` : null) : `Budget: ${budget}\nTimeline: ${deadline}`,
    '',
    body.trim(),
  ]
    .filter((line) => line !== null)
    .join('\n')
  const mail = `mailto:${studio.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(note)}`
  const chat = `${studio.whatsapp}?text=${encodeURIComponent(note)}`

  function submit(event: FormEvent) {
    event.preventDefault()
    if (name.trim().length < 2) return setError('Please enter your full name.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Please check the email address.')
    if (phone && !/^\+?[\d\s()-]+$/.test(phone)) return setError('Please check your phone number.')
    if (phone && !/^\d{8,15}$/.test(phone.replace(/\D/g, '')))
      return setError('Please include a valid phone number or leave it empty.')
    if (applying && link && !/^https?:\/\//i.test(link))
      return setError('Please add an https:// link for your portfolio.')
    if (!body.trim())
      return setError(applying ? 'Include a brief introduction.' : 'Add a few words about the project.')
    setError('')
    review(true)
  }

  if (ready)
    return (
      <div className="drawer-pad handoff">
        <button className="text-link" onClick={() => review(false)}>
          <ArrowLeft size={16} aria-hidden />
          Edit {applying ? 'application' : 'brief'}
        </button>
        <h2 className="sheet-title" tabIndex={-1} ref={focusStep}>
          {applying ? 'Your application' : 'Your project brief'}
        </h2>
        <p className="sheet-lead">
          Choose where to send it. Your message is ready to review and send in your email app or WhatsApp.
        </p>
        <pre>{note}</pre>
        <div className="sheet-actions">
          <a
            className={`action ${applying ? 'action-outline' : ''}`}
            href={chat}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={17} aria-hidden />
            Continue to WhatsApp
          </a>
          <a className={`action ${applying ? '' : 'action-outline'}`} href={mail}>
            <Mail size={17} aria-hidden />
            Send by email
          </a>
        </div>
        <div className="send-copy">
          <a href={`mailto:${studio.email}`}>{studio.email}</a>
          <CopyButton label="Copy message" text={note} />
        </div>
      </div>
    )

  return (
    <form className="drawer-pad" onSubmit={submit} onChange={() => setError('')}>
      <h2 className="sheet-title">{title}</h2>
      <p className="sheet-lead">
        {applying
          ? 'Introduce yourself and share a link to your work. The founders review applications directly.'
          : 'Tell Swapnil and Rushikesh what you have in mind. They can help you choose the right scope before you make a payment.'}
      </p>
      <div className="form-layout">
        <label className="span-full">
          {applying ? 'Role' : 'What do you need?'}
          <select className="field" value={topic} onChange={(e) => setTopic(e.target.value)}>
            {(applying ? positions : offerings).map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label>
          Full name
          <input
            className="field"
            required
            autoComplete="name"
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
          />
        </label>
        <label>
          Email address
          <input
            className="field"
            required
            type="email"
            autoComplete="email"
            maxLength={120}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <label className={applying ? '' : 'span-full'}>
          Phone <span>(optional)</span>
          <input
            className="field"
            type="tel"
            autoComplete="tel"
            placeholder="+91"
            maxLength={22}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
        {applying ? (
          <label>
            Portfolio or CV <span>(optional)</span>
            <input
              className="field"
              type="url"
              inputMode="url"
              placeholder="https://"
              maxLength={260}
              value={link}
              onChange={(e) => setLink(e.target.value)}
            />
          </label>
        ) : (
          <>
            <label>
              Budget
              <select className="field" value={budget} onChange={(e) => setBudget(e.target.value)}>
                {budgets.concat('Custom quote').map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </label>
            <label>
              Target launch
              <select className="field" value={deadline} onChange={(e) => setDeadline(e.target.value)}>
                {deadlines.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
          </>
        )}
        <label className="span-full">
          {applying ? 'About you' : 'Project brief'}
          <textarea
            className="field"
            rows={4}
            maxLength={850}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={
              applying
                ? 'What have you worked on? What would you like to do next?'
                : 'What are you building, and who will use it?'
            }
          />
        </label>
      </div>
      {error && (
        <p role="alert" className="message-error">
          {error}
        </p>
      )}
      <button className="action primary-submit" type="submit">
        Review {applying ? 'application' : 'project brief'} <ArrowRight size={17} aria-hidden />
      </button>
      <p className="form-hint">
        You can send your {applying ? 'application' : 'brief'} by email or WhatsApp after review.
      </p>
      {applying && (
        <a className="text-link" href={studio.careersForm} target="_blank" rel="noreferrer">
          Use the studio's Google Form instead <ArrowUpRight size={16} aria-hidden />
        </a>
      )}
    </form>
  )
}

export function InternAccess() {
  const portal = process.env.NEXT_PUBLIC_INTERN_PORTAL_URL as string | undefined
  const [email, setEmail] = useState('')
  const body = `Hi SS Code Hub, please resend my private intern sign-in link to my registered address: ${email.trim()}.`
  return (
    <div className="drawer-pad">
      <h2 className="sheet-title">Intern Login</h2>
      <p className="sheet-lead">
        {portal
          ? 'Sign in to the workspace with the account you registered during onboarding.'
          : 'Open the private workspace link in your onboarding email to sign in.'}
      </p>
      {portal && (
        <a className="action mt-7" href={portal} target="_blank" rel="noreferrer">
          Open intern portal <ArrowUpRight size={18} aria-hidden />
        </a>
      )}
      <form
        className="access-request"
        action={`mailto:${studio.email}`}
        onSubmit={(e) => {
          e.preventDefault()
          window.location.href = `mailto:${studio.email}?subject=Intern%20portal%20access&body=${encodeURIComponent(body)}`
        }}
      >
        <h3>Need another invitation?</h3>
        <p>Request a new link from the studio by email.</p>
        <label>
          Registered email address
          <input
            className="field"
            autoComplete="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <button type="submit" className="action">
          Request access by email <ArrowUpRight size={17} aria-hidden />
        </button>
      </form>
    </div>
  )
}
