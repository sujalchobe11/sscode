import { ArrowUpRight, LockKeyhole } from 'lucide-react';
import { meta } from '@/lib/directory';
import { portal } from '@/lib/portal';
import { studio, mail } from '@/lib/studio';
import { Action, More } from '@/ui/common';
import './access.css';

export const metadata = meta('/admin');
export default async function Admin() {
  const destination = await portal('admin');
  const support = mail(
    studio.email,
    'Administrator access request',
    'Hello SS Code Hub, I need help accessing the studio administration portal.',
  );
  return (
    <section className="admin-gateway dark grid-paper">
      <div className="wrap">
        <div className="gate-emblem" aria-hidden="true">
          <div />
          <div />
          <div />
          <LockKeyhole size={39} />
        </div>
        <h1>Admin portal</h1>
        <p>
          For authorised studio staff only.{' '}
          {destination
            ? `Continue to ${new URL(destination).hostname} to sign in. No credentials are collected here.`
            : 'Use the private sign-in link issued to you by the studio or request access below.'}
        </p>
        {destination && (
          <Action kind="paper" href={destination} external>
            Open staff portal
          </Action>
        )}
        <a className="text-link" href={support}>
          Request access help <ArrowUpRight size={17} />
        </a>
        <div className="gate-switch">
          <More href="/guide#track">Track a client order</More>
          <More href="/intern-login">Intern access</More>
        </div>
      </div>
    </section>
  );
}
