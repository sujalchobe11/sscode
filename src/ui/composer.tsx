'use client';
import { useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { mail, message, roles, studio } from '@/lib/studio';
import { CopyText } from './tools';

const services = [
  'Web development',
  'Mobile app development',
  'E-commerce',
  'Custom software',
  'AI development',
  'Business automation',
  'Other / not sure',
];
export default function Composer({ role, subject }: { role?: number; subject?: string }) {
  const application = role !== undefined;
  const [review, setReview] = useState<{ body: string; title: string } | null>(null);
  const form = useRef<HTMLFormElement>(null);
  function focus() {
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[data-focus]')?.focus());
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const entry = new FormData(e.currentTarget);
    const get = (key: string) => String(entry.get(key) ?? '').trim();
    for (const field of ['name', 'details']) {
      if (!get(field)) {
        const el = e.currentTarget.elements.namedItem(field) as HTMLInputElement;
        el.setCustomValidity('Please fill this in.');
        el.reportValidity();
        return;
      }
    }
    const title = `${application ? 'Application' : 'Project brief'}: ${get('topic')}`;
    const body = [
      `Hello SS Code Hub,`,
      '',
      title,
      `Name: ${get('name')}`,
      `Email: ${get('email')}`,
      ...(get('extra') ? [`${application ? 'Portfolio' : 'Budget'}: ${get('extra')}`] : []),
      '',
      get('details'),
    ].join('\n');
    setReview({ title, body });
    focus();
  }
  return (
    <form className="composer" ref={form} onSubmit={submit}>
      <div hidden={!!review}>
        <h2 data-focus={review ? undefined : true} tabIndex={-1}>
          {application ? 'Apply to the studio' : 'Project brief'}
        </h2>
        <div className="compose-fields">
          <label className="field wide">
            {application ? 'Role' : 'What do you need?'}
            <select name="topic" defaultValue={application ? roles[role].title : subject || ''} required>
              {!application && (
                <option value="" disabled>
                  Select a service
                </option>
              )}
              {!application && subject && !services.includes(subject) && <option>{subject}</option>}
              {(application ? roles.map((r) => r.title) : services).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="field">
            Your name
            <input
              name="name"
              required
              autoComplete="name"
              onInput={(e) => e.currentTarget.setCustomValidity('')}
              maxLength={75}
            />
          </label>
          <label className="field">
            Email address
            <input name="email" type="email" required autoComplete="email" maxLength={128} />
          </label>
          {application ? (
            <label className="field wide">
              Portfolio or CV link (optional)
              <input name="extra" type="url" inputMode="url" maxLength={220} placeholder="https://" />
            </label>
          ) : (
            <label className="field wide">
              Project budget (optional)
              <select name="extra">
                <option value="">Not decided</option>
                <option>Under ₹15,000</option>
                <option>₹15,000 – ₹30,000</option>
                <option>₹30,000 – ₹75,000</option>
                <option>Over ₹75,000</option>
              </select>
            </label>
          )}
          <label className="field wide">
            {application ? 'What have you worked on?' : 'Tell us about the project'}
            <textarea
              name="details"
              onInput={(e) => e.currentTarget.setCustomValidity('')}
              maxLength={800}
              rows={4}
              required
              placeholder={
                application
                  ? 'Your experience, availability and what you want to work on.'
                  : 'What should a customer be able to do? Include any deadlines.'
              }
            />
          </label>
        </div>
        <button className="btn hot" type="submit">
          Review {application ? 'application' : 'brief'}
          <ArrowRight size={17} />
        </button>
        <p className="tiny muted">Nothing is sent yet. You’ll choose email or WhatsApp after reviewing.</p>
      </div>
      {review && (
        <div className="compose-check">
          <h2 data-focus tabIndex={-1}>
            Review your {application ? 'application' : 'brief'}
          </h2>
          <pre>{review.body}</pre>
          <p>
            Choose an app, then press send there. If it doesn’t open, copy your message to {studio.email}.
          </p>
          <div className="row">
            <a className="btn" href={message(review.body)} target="_blank" rel="noreferrer">
              WhatsApp <ArrowUpRight size={17} />
            </a>
            <a className="btn ghost" href={mail(studio.email, review.title, review.body)}>
              Email <ArrowUpRight size={17} />
            </a>
          </div>
          <div className="spread">
            <button
              type="button"
              className="text-link"
              onClick={() => {
                setReview(null);
                focus();
              }}
            >
              <ArrowLeft size={16} />
              Edit
            </button>
            <CopyText value={review.body} label="Copy message" />
          </div>
        </div>
      )}
    </form>
  );
}
