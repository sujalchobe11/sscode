'use client';
import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Eye,
  EyeOff,
  KanbanSquare,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { api } from './shell';
import { Mark } from '@/ui/common';
import { DotBoard } from './widgets';

export default function AuthScreen({
  mode,
  tokenRequired,
}: {
  mode: 'setup' | 'login';
  tokenRequired: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reveal, setReveal] = useState(false);
  const setup = mode === 'setup';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
    if (setup && values.password !== values.confirm) {
      setError('The two passwords don’t match.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      // On success the console gate swaps this screen for the signed-in console.
      await api('/api/admin/auth', 'POST', { ...values, intent: mode });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Something went wrong. Try again.');
      setBusy(false);
    }
  }

  return (
    <main className="gate">
      <section className="gate-panel" aria-hidden="true">
        <div className="gate-brand">
          <Mark />
          <span>SS Code Hub · Studio console</span>
        </div>
        <DotBoard messages={['CONSOLE']} />
        <p className="gate-title">Payments, briefs and hiring in one place.</p>
        <ul className="gate-points">
          <li>
            <Wallet size={17} /> Verify UPI transfers against customer receipts
          </li>
          <li>
            <KanbanSquare size={17} /> Move project briefs through your pipeline
          </li>
          <li>
            <BadgeCheck size={17} /> Review applications and keep private notes
          </li>
        </ul>
      </section>
      <section className="gate-form">
        <a className="gate-home" href="/">
          <ArrowLeft size={16} aria-hidden="true" /> Back to website
        </a>
        <div className="gate-inner">
          <p className="c-kicker">{setup ? 'First-time setup' : 'Staff only'}</p>
          <h1>{setup ? 'Create the first administrator' : 'Sign in to the console'}</h1>
          <p>
            {setup
              ? 'This screen is available only until the first account exists. You can add teammates later from Settings.'
              : 'Use the email address and password your studio administrator set up for you.'}
          </p>
          <form className="c-form" onSubmit={submit}>
            {setup && (
              <div className="c-field">
                <label htmlFor="console-name">Your name</label>
                <input
                  id="console-name"
                  name="name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={60}
                />
              </div>
            )}
            <div className="c-field">
              <label htmlFor="console-email">Email</label>
              <input
                id="console-email"
                name="email"
                type="email"
                autoComplete="username"
                required
                maxLength={128}
              />
            </div>
            <div className="c-field">
              <label htmlFor="console-password">Password</label>
              <div className="pw">
                <input
                  id="console-password"
                  name="password"
                  type={reveal ? 'text' : 'password'}
                  autoComplete={setup ? 'new-password' : 'current-password'}
                  required
                  minLength={setup ? 10 : 1}
                  maxLength={200}
                  aria-describedby={setup ? 'console-password-hint' : undefined}
                />
                <button
                  type="button"
                  aria-label={reveal ? 'Hide password' : 'Show password'}
                  aria-pressed={reveal}
                  onClick={() => setReveal((value) => !value)}
                >
                  {reveal ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                </button>
              </div>
              {setup && (
                <span className="c-hint" id="console-password-hint">
                  At least 10 characters.
                </span>
              )}
            </div>
            {setup && (
              <div className="c-field">
                <label htmlFor="console-confirm">Confirm password</label>
                <input
                  id="console-confirm"
                  name="confirm"
                  type={reveal ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={10}
                  maxLength={200}
                />
              </div>
            )}
            {setup && tokenRequired && (
              <div className="c-field">
                <label htmlFor="console-token">Setup code</label>
                <input id="console-token" name="token" autoComplete="off" required maxLength={200} />
              </div>
            )}
            {error && (
              <p className="gate-error" role="alert">
                {error}
              </p>
            )}
            <button className="c-btn c-btn-hot" type="submit" disabled={busy}>
              {busy ? 'One moment…' : setup ? 'Create account' : 'Sign in'}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </form>
          <p className="gate-note">
            <ShieldCheck size={16} aria-hidden="true" />
            Sessions use a secure, http-only cookie and end after seven days.
          </p>
        </div>
      </section>
    </main>
  );
}
