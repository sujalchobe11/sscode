'use client';
import { useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Database,
  KeyRound,
  MonitorSmartphone,
  Plug,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { MemberView } from '@/lib/admin/format';
import { refreshConsole } from '@/lib/admin/store';
import { api, errorText, useToast } from '../shell';
import { SampleData } from '../widgets';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export default function SettingsPanel({
  me,
  members,
  sessions,
  sample,
}: {
  me: { id: number; name: string; email: string };
  members: MemberView[];
  sessions: number;
  sample: number;
}) {
  const notify = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const refresh = () => refreshConsole();

  async function run(key: string, task: () => Promise<void>) {
    setBusy(key);
    try {
      await task();
    } catch (error) {
      notify(errorText(error), 'error');
    } finally {
      setBusy(null);
    }
  }

  function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const next = String(data.get('next') ?? '');
    if (next !== String(data.get('confirm') ?? '')) {
      notify('The new passwords don’t match.', 'error');
      return;
    }
    void run('password', async () => {
      await api('/api/admin/team', 'POST', {
        intent: 'password',
        current: String(data.get('current') ?? ''),
        next,
      });
      form.reset();
      notify('Password updated. Other sessions were signed out.');
      refresh();
    });
  }

  function addMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    void run('add', async () => {
      await api('/api/admin/team', 'POST', {
        intent: 'create',
        name,
        email: String(data.get('email') ?? ''),
        password: String(data.get('password') ?? ''),
      });
      form.reset();
      notify(`${name} can now sign in.`);
      refresh();
    });
  }

  function remove(member: MemberView) {
    if (!window.confirm(`Remove ${member.name}’s access to the console?`)) return;
    void run(`remove-${member.id}`, async () => {
      await api('/api/admin/team', 'DELETE', { id: member.id });
      notify(`${member.name} no longer has access.`);
      refresh();
    });
  }

  function revoke() {
    void run('revoke', async () => {
      const result = await api<{ count: number }>('/api/admin/team', 'POST', { intent: 'revoke' });
      notify(
        result.count
          ? `Signed out ${result.count} other session${result.count === 1 ? '' : 's'}.`
          : 'No other sessions were active.',
      );
      refresh();
    });
  }

  return (
    <div className="settings">
      <section className="c-card" aria-labelledby="account-title">
        <h2 id="account-title">
          <KeyRound size={17} aria-hidden="true" /> Your account
        </h2>
        <dl className="detail-list">
          <div>
            <dt>Name</dt>
            <dd>{me.name}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{me.email}</dd>
          </div>
        </dl>
        <form className="c-form" onSubmit={changePassword} aria-labelledby="password-title">
          <h3 id="password-title">Change password</h3>
          <div className="c-field">
            <label htmlFor="pw-current">Current password</label>
            <input id="pw-current" name="current" type="password" autoComplete="current-password" required />
          </div>
          <div className="c-field">
            <label htmlFor="pw-next">New password</label>
            <input
              id="pw-next"
              name="next"
              type="password"
              autoComplete="new-password"
              minLength={10}
              maxLength={200}
              required
            />
          </div>
          <div className="c-field">
            <label htmlFor="pw-confirm">Confirm new password</label>
            <input
              id="pw-confirm"
              name="confirm"
              type="password"
              autoComplete="new-password"
              minLength={10}
              maxLength={200}
              required
            />
          </div>
          <button type="submit" className="c-btn" disabled={busy === 'password'}>
            Update password
          </button>
        </form>
      </section>

      <section className="c-card" aria-labelledby="team-title">
        <h2 id="team-title">
          <ShieldCheck size={17} aria-hidden="true" /> Team
        </h2>
        <ul className="team">
          {members.map((m) => (
            <li key={m.id}>
              <span className="avatar" aria-hidden="true">
                {initials(m.name)}
              </span>
              <div>
                <strong>
                  {m.name}
                  {m.id === me.id && <span className="c-badge">You</span>}
                </strong>
                <span>{m.email}</span>
                <span className="team-meta">
                  Since {m.since} ·{' '}
                  {m.lastSeen === 'Never signed in' ? m.lastSeen : `Last sign-in ${m.lastSeen}`}
                </span>
              </div>
              {m.id !== me.id && members.length > 1 && (
                <button
                  type="button"
                  className="c-icon bad"
                  aria-label={`Remove ${m.name}`}
                  disabled={busy === `remove-${m.id}`}
                  onClick={() => remove(m)}
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
        <form className="c-form" onSubmit={addMember} aria-labelledby="add-title">
          <h3 id="add-title">Add an administrator</h3>
          <div className="c-field">
            <label htmlFor="member-name">Name</label>
            <input id="member-name" name="name" autoComplete="off" minLength={2} maxLength={60} required />
          </div>
          <div className="c-field">
            <label htmlFor="member-email">Email address</label>
            <input id="member-email" name="email" type="email" autoComplete="off" maxLength={128} required />
          </div>
          <div className="c-field">
            <label htmlFor="member-password">Temporary password</label>
            <input
              id="member-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={10}
              maxLength={200}
              required
              aria-describedby="member-hint"
            />
          </div>
          <p className="c-hint" id="member-hint">
            Share it privately. They can change it here after signing in.
          </p>
          <button type="submit" className="c-btn" disabled={busy === 'add'}>
            <Plus size={16} aria-hidden="true" /> Add administrator
          </button>
        </form>
      </section>

      <section className="c-card" aria-labelledby="sessions-title">
        <h2 id="sessions-title">
          <MonitorSmartphone size={17} aria-hidden="true" /> Sessions
        </h2>
        <p className="c-card-sub">
          You’re signed in on {sessions} device{sessions === 1 ? '' : 's'}. Sessions end automatically after
          seven days.
        </p>
        <div>
          <button
            type="button"
            className="c-btn c-btn-ghost"
            disabled={busy === 'revoke' || sessions < 2}
            onClick={revoke}
          >
            Sign out other sessions
          </button>
        </div>
      </section>

      <section className="c-card" aria-labelledby="sample-title">
        <h2 id="sample-title">
          <Database size={17} aria-hidden="true" /> Sample data
        </h2>
        <p className="c-card-sub">
          {sample
            ? `${sample} sample records are mixed in with the rest of the data. They’re labelled Sample everywhere.`
            : 'Load realistic payments, briefs and applications to explore the console. Other records are never affected.'}
        </p>
        <SampleData count={sample} />
      </section>

      <section className="c-card settings-wide" aria-labelledby="sources-title">
        <h2 id="sources-title">
          <Plug size={17} aria-hidden="true" /> Connected sources
        </h2>
        <ul className="sources">
          <li>
            <strong>Pay by UPI page and homepage checkout</strong>
            <span>UPI receipts use order IDs like SSC-2026-0A1B2C3D4E</span>
          </li>
          <li>
            <strong>Contact page and homepage project panel</strong>
            <span>Project briefs move from New through Won or Lost</span>
          </li>
          <li>
            <strong>Careers applications</strong>
            <span>Applications move from New through Offer or Declined</span>
          </li>
          <li>
            <strong>
              <a className="c-link" href="/guide#verify" target="_blank" rel="noreferrer">
                Client guide <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </strong>
            <span>Customers keep their receipt and ask the studio to confirm a transfer</span>
          </li>
        </ul>
      </section>
    </div>
  );
}
