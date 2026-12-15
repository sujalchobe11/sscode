import { ArrowUpRight, Fingerprint } from 'lucide-react';
import { meta } from '@/lib/directory';
import { legalEmail, mail } from '@/lib/studio';
import { Print } from '@/ui/tools';
import './privacy.css';

export const metadata = meta('/privacy');
const rights = [
  ['Information', 'Request a summary of the data being processed and the processing activities.'],
  [
    'Correction and erasure',
    'Correct inaccurate data, or ask us to delete data no longer needed for the original purpose.',
  ],
  [
    'Withdraw consent',
    'Withdraw consent at any time, subject to contractual and legal obligations. This may affect the services we can provide.',
  ],
  ['Nomination', 'Nominate someone to exercise your rights in the event of death or incapacity.'],
];
export default function Privacy() {
  return (
    <article className="data-notice">
      <div className="privacy-strip">
        <div className="wrap">
          <div>
            <div className="mono">
              <Fingerprint size={17} /> Data protection / India
            </div>
            <h1>Privacy policy</h1>
            <p>
              Last updated <time dateTime="2026-01-15">15 January 2026</time>
            </p>
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 500 450"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
          >
            {Array.from({ length: 23 }, (_, i) => {
              const r = 10 + i * 10;
              const y = 244 + i * 1.9;
              return (
                <path
                  key={i}
                  strokeWidth="3.4"
                  d={`M ${236 - r} 468 Q ${258 - r} 372 ${250 - r} ${y} A ${r} ${r * 1.18} 0 0 1 ${250 + r} ${y} Q ${260 + r} 370 ${230 + r} 482`}
                  strokeDasharray={`${110 + i * 28} 17 ${50 + i * 9} 19 140 18 560`}
                  strokeDashoffset={i * 11}
                />
              );
            })}
          </svg>
        </div>
      </div>
      <div className="wrap privacy-flow space">
        <aside>
          <strong className="mono">Privacy desk</strong>
          <a href="#rights">
            Exercise your rights <ArrowUpRight size={16} />
          </a>
          <a href="#grievance">
            Raise a concern <ArrowUpRight size={16} />
          </a>
          <Print />
        </aside>
        <div className="privacy-content">
          <section>
            <h2>Notice and consent</h2>
            <p>
              SS Code Hub is the Data Fiduciary for the personal data described here. This notice explains how
              we collect, process and protect that data under India’s Digital Personal Data Protection (DPDP)
              Act, 2023.
            </p>
            <p>
              By engaging our services, submitting our Client Onboarding Form or providing an Authorization
              Letter, you give explicit, clear and affirmative consent to the processing described in this
              policy.
            </p>
          </section>
          <section>
            <h2>What we collect</h2>
            <p>We limit collection to information needed for the service.</p>
            <dl>
              <dt>Personal and business details</dt>
              <dd>Full name, company or business name, phone number, email and business address.</dd>
              <dt>Project details</dt>
              <dd>Target customers, business description and website requirements.</dd>
              <dt>Financial details</dt>
              <dd>
                Payment information for project costs. When you voluntarily authorise an integration through a
                Client Authorization Letter, this may include the account name, bank name, account number,
                IFSC or UPI ID to display or connect on your website.
              </dd>
            </dl>
          </section>
          <section>
            <h2>Why we use it</h2>
            <p>
              We use this information to develop, host and implement your project, integrate payment details
              you have authorised for your business, communicate updates, process invoices and maintain our
              business relationship.
            </p>
            <p>
              On this site, drafting a brief or application and calculating grades happens in your browser. If
              you send a message through another app, that provider handles it under its own terms.
            </p>
          </section>
          <section>
            <h2>Protection and retention</h2>
            <p>
              We use reasonable safeguards against personal data breaches and enterprise infrastructure such
              as Google Firebase. We keep data only as long as necessary for the specified purpose, unless the
              law requires longer retention.
            </p>
          </section>
          <section>
            <h2>Third-party processing</h2>
            <p>
              We do not sell your personal data. We share necessary information only with processors such as
              hosting providers and payment gateways like Razorpay to fulfil service obligations. Those
              processors are bound by confidentiality and data protection obligations.
            </p>
          </section>
          <section id="rights">
            <h2>Your rights</h2>
            <p>
              As a Data Principal, you can exercise these rights under the DPDP Act. Select a topic to prepare
              an email to the support team.
            </p>
            {rights.map(([name, description]) => (
              <a
                className="right-mail"
                key={name}
                href={mail(
                  legalEmail,
                  `Privacy request: ${name}`,
                  `Hello SS Code Hub,\nI would like to exercise my right to ${name.toLowerCase()} under the DPDP Act. Please advise me on the next steps.`,
                )}
              >
                <span>
                  <strong>{name}</strong>
                  {description}
                </span>
                <ArrowUpRight size={20} />
              </a>
            ))}
          </section>
          <section id="grievance">
            <h2>Grievance redressal</h2>
            <p>
              Contact the Grievance Officer or Support Team with questions, concerns or a request to exercise
              your rights. We are committed to timely resolution as mandated by the DPDP Act.
            </p>
            <a className="text-link" href={`mailto:${legalEmail}`}>
              {legalEmail}
              <ArrowUpRight size={19} />
            </a>
          </section>
        </div>
      </div>
    </article>
  );
}
