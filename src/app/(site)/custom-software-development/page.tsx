import { meta } from '@/lib/directory';
import { Dot, Kicker, More, Pic, Start } from '@/ui/common';
import Desk from './desk';
import './systems.css';

export const metadata = meta('/custom-software-development', 'Custom software & administrative portals');
export default function Software() {
  return (
    <>
      <section className="systems">
        <div className="wrap">
          <div className="systems-intro">
            <div>
              <Kicker>Internal tools & portals</Kicker>
              <h1>
                Custom software
                <Dot />
              </h1>
            </div>
            <div>
              <p>
                An admin panel that matches how your staff actually work. Track approvals, publish reports and
                keep everyone on the same record.
              </p>
              <More href="/contact?service=Custom%20software">Discuss a workflow</More>
            </div>
          </div>
          <Desk />
        </div>
      </section>
      <section className="wrap system-facts space">
        <Pic id="system" alt="Interlocking machined components with one orange module" />
        <div>
          <h2>Built around your operation.</h2>
          <h3>Access by responsibility</h3>
          <p>
            Map the actions each client, employee and manager needs. Role checks govern which records each
            person can view or update.
          </p>
          <h3>One record across devices</h3>
          <p>
            Cloud Firestore synchronises approved changes across the web portal and mobile devices. Reports,
            invoices and PDF exports draw from that same data.
          </p>
          <h3>Cost over time</h3>
          <p>
            Compare a one-time build plus support and hosting to your current per-seat subscription. Custom
            ownership makes most sense when your workflow or growing headcount justifies the investment.
          </p>
          <div className="actions">
            <Start service="Custom software" />
            <More href="/showcase#hotel">See Hotel Pro</More>
          </div>
        </div>
      </section>
    </>
  );
}
