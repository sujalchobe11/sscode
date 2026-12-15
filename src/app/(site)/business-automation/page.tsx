import { meta } from '@/lib/directory';
import { Dot, More, Pic, Start } from '@/ui/common';
import { Flow, Savings } from './workbench';
import './automation.css';

export const metadata = meta('/business-automation', 'Business automation & cloud workflows');
export default function Automation() {
  return (
    <>
      <div className="wrap auto-title">
        <h1>
          Business automation
          <Dot />
        </h1>
        <div className="spread">
          <p className="deck">
            Connect the steps between a customer’s first message and your team’s follow-up.
          </p>
          <Start service="Business automation">Map a workflow</Start>
        </div>
      </div>
      <Flow />
      <section className="wrap auto-rules space">
        <Pic id="relay" alt="Three linked drive wheels" />
        <div>
          <h2>When this happens…</h2>
          <dl>
            <dt>A customer enquires</dt>
            <dd>Save the lead in Firestore, assign it in your CRM and alert the right member of staff.</dd>
            <dt>A payment clears</dt>
            <dd>Send a receipt, update the order and notify the customer by email, SMS or WhatsApp.</dd>
            <dt>The day ends</dt>
            <dd>
              Run scheduled cloud functions to prepare a sales report, resize new product images or tidy
              outdated records.
            </dd>
          </dl>
          <More href="/custom-software-development">Connect a custom dashboard</More>
        </div>
      </section>
      <Savings />
    </>
  );
}
