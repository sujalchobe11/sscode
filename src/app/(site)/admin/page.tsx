import { ArrowUpRight, KeyRound, LockKeyhole, ShieldCheck } from 'lucide-react';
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
    <section className="admin-console">
      <div className="wrap admin-console-wrap">
        <header className="admin-console-heading">
          <div className="admin-kicker mono">
            <i aria-hidden="true" /> Studio systems <span>/</span> Access 01
          </div>
          <h1>
            Admin portal<span>.</span>
          </h1>
          <p>Private workspace access for authorised SS Code Hub staff.</p>
        </header>

        <div className="admin-console-grid">
          <section className="admin-access-panel" aria-labelledby="admin-access-title">
            <div className="admin-panel-label mono">
              <span>Authentication / Private</span>
              <LockKeyhole size={18} aria-hidden="true" />
            </div>
            <div className="admin-panel-mark" aria-hidden="true">
              <KeyRound size={24} />
            </div>
            <h2 id="admin-access-title">Studio workspace</h2>
            <AdminPortalStatus candidate={destination} />
            <div className="admin-panel-help">
              <More href={support}>Request access help</More>
            </div>
          </section>

          <aside className="admin-security-panel">
            <div className="admin-panel-label mono">
              <span>Access policy / 02</span>
              <ShieldCheck size={19} aria-hidden="true" />
            </div>
            <h2>Private by design</h2>
            <p>
              Sign-in is handled by the studio’s private system. This public site never asks for or stores your
              password.
            </p>
            <div className="admin-security-note mono">
              <span className="admin-security-dot" /> No credentials stored here
            </div>
          </aside>
        </div>

        <nav className="admin-related" aria-label="Related studio pages">
          <span className="mono">Related pages</span>
          <More href="/guide">Client guide</More>
          <More href="/contact">Contact the studio</More>
          <a className="admin-return" href="/">
            Back to home <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </nav>
      </div>
    </section>
  );
}
