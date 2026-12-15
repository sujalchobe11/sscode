import { ArrowUpRight, LockKeyhole } from 'lucide-react';
import { meta } from '@/lib/directory';
import { portalUrl } from '@/lib/portal';
import { studio, mail } from '@/lib/studio';
import { More } from '@/ui/common';
import { AdminPortalStatus } from '@/ui/portal-action';
import './access.css';

export const metadata = meta('/admin');
export default function Admin() {
  const destination = portalUrl('admin');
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
        <AdminPortalStatus candidate={destination} />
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
