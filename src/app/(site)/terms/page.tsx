import { meta } from '@/lib/directory';
import { legalEmail, pad } from '@/lib/studio';
import { Mark, More } from '@/ui/common';
import { Print } from '@/ui/tools';
import './terms.css';

export const metadata = meta('/terms');
const clauses = [
  [
    'Acceptance & scope of work',
    <>
      By engaging SS Code Hub and signing the Client Onboarding Form, you agree to these terms. Features,
      pages and design finalised at the beginning of the project define the scope of work. Features or changes
      outside that scope are charged separately.
    </>,
  ],
  [
    'Design & modifications',
    <>
      During the design phase, each section includes up to two revisions. Additional revisions and changes
      incur extra charges.
    </>,
  ],
  [
    'Client responsibilities & timeline',
    <>
      Provide the required content, including text, images, logos and brand colours, on time. Delivery depends
      on timely responses. Missing content and delayed feedback will delay delivery.
    </>,
  ],
  [
    'Payment & cancellation',
    <>
      <strong>Advance.</strong> A 50% payment is required to start work. The onboarding terms describe the
      advance as non-refundable in the event of a client-side delay or cancellation.
      <br />
      <br />
      <strong>Final payment.</strong> Pay the remaining 50% before final delivery. Deployment and handover
      take place only after payment in full.
      <aside>
        The studio also publishes a <a href="/refund-policy">24-hour deposit refund policy</a>. Confirm how
        that policy applies to your signed scope in writing before transferring an advance.
      </aside>
    </>,
  ],
  [
    'Ownership',
    <>
      Full ownership of the website, custom code and designs transfers to the client only once SS Code Hub has
      received complete payment.
    </>,
  ],
  [
    'Support & maintenance',
    <>
      Standard basic support covers up to one month after delivery. Further maintenance, updates or support
      are charged under a separate agreement. Check your written package scope for any additional included
      coverage.
    </>,
  ],
  [
    'Financial transactions & liability',
    <>
      If you voluntarily provide banking or payment details, including bank account or UPI details, for
      integration or display through a Client Authorization Letter, SS Code Hub’s responsibility is limited to
      development and technical implementation.
      <br />
      <br />
      SS Code Hub is not responsible for financial transactions, disputes, fraud or payment issues arising
      through the website. The client assumes full responsibility for transactions and indemnifies SS Code Hub
      from legal liability relating to use or display of those payment details.
    </>,
  ],
  [
    'Communication',
    <>
      Requests, feedback and approvals must be in writing, including WhatsApp, email or official onboarding
      forms. Verbal instructions alone are not considered valid or actionable.
    </>,
  ],
  [
    'Contact',
    <>
      Send legal inquiries about these terms to <a href={`mailto:${legalEmail}`}>{legalEmail}</a>.
    </>,
  ],
] as const;
export default function Terms() {
  return (
    <div className="contract-table">
      <div className="wrap">
        <div className="contract-tools">
          <More href="/guide">Client guide</More>
          <Print />
        </div>
        <article className="contract-page">
          <div className="contract-head mono">
            <div>
              <Mark />
              SS Code Hub
            </div>
            <span>Client terms &nbsp; / &nbsp; 09 clauses</span>
          </div>
          <h1>
            Terms &<br />
            <i>conditions</i>
          </h1>
          <p className="contract-date">
            Last updated <time dateTime="2026-01-15">15 January 2026</time>
          </p>
          {clauses.map(([title, content], i) => (
            <section key={title} id={`clause-${i + 1}`}>
              <a className="mono" href={`#clause-${i + 1}`} aria-label={`Link to clause ${i + 1}`}>
                § {pad(i + 1)}
              </a>
              <div>
                <h2>{title}</h2>
                <div className="contract-text">{content}</div>
              </div>
            </section>
          ))}
          <div className="contract-seal">
            <span>
              SS Code Hub
              <br />
              Chhatrapati Sambhajinagar, IN
            </span>
            <div>
              <Mark />
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
