import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react';
import { meta } from '@/lib/directory';
import { message, studio, pad } from '@/lib/studio';
import { More, Pic } from '@/ui/common';
import { Print } from '@/ui/tools';
import './guide.css';

export const metadata = meta('/guide', 'Client guide to booking, payments and orders');
const chapters = [
  {
    title: 'Accounts & access',
    id: 'access',
    body: (
      <>
        <p>
          For a new project on this site, prepare a brief and send it to the studio. You don’t need a password
          to talk to a founder or create a direct UPI acknowledgement.
        </p>
        <p>
          If you use the studio’s account-based ordering site, choose Login, then Sign Up. Enter your real
          name, email, Indian phone number and password there. Use the same account for future orders.
        </p>
        <a className="text-link" href="https://sscodehub.in/#home" rel="noreferrer" target="_blank">
          Open the studio’s public site <ArrowUpRight size={16} />
        </a>
      </>
    ),
  },
  {
    title: 'Choose a service',
    id: 'choose',
    body: (
      <>
        <p>
          Browse the Showcase for a similar project. Choose web or app development on the plans page and
          compare the number of pages or screens, admin access, integrations and support.
        </p>
        <p>
          If you need an integration or a feature outside a listed package, include it in your brief. The team
          will confirm a written scope and quote.
        </p>
        <div className="row">
          <More href="/showcase">Showcase Lab</More>
          <More href="/plans">Compare plans</More>
        </div>
      </>
    ),
  },
  {
    title: 'Book & pay',
    id: 'book',
    body: (
      <>
        <p>
          Agree on the scope, dates and amount first. For a direct transfer here, choose an advance or the
          complete plan, then scan the QR code with your UPI app. Check the recipient and amount on your
          phone. The five-minute timer applies to the browser session, not the bank.
        </p>
        <p>
          On the account-based site, sign in and choose Book Now. It offers instant YouPI checkout with
          dynamic QR or app links for GPay, PhonePe, Paytm and CRED, as well as manual UPI transfers.
        </p>
        <div className="row">
          <More href="/pay">Direct checkout</More>
          <More href="/refund-policy">Check refund terms</More>
        </div>
      </>
    ),
  },
  {
    title: 'Track a project',
    id: 'track',
    body: (
      <>
        <p>
          For account-based bookings, sign in and open My Orders to view current and past projects. Manual
          transfers remain pending until the studio confirms them.
        </p>
        <p>
          For a direct booking, keep the order ID from your receipt. Reply to the studio conversation with
          that ID to request an update. Use your staging link to review changes and send approvals in writing.
        </p>
        <More href={message('Hello, I would like to check my project status. My order ID is: ')} external>
          Request an update
        </More>
      </>
    ),
  },
  {
    title: 'Verify a transfer',
    id: 'verify',
    body: (
      <>
        <p>
          After a successful transfer, enter your WhatsApp number and optional 12-digit reference. Download
          the pending receipt, then send the order ID and payment screenshot on WhatsApp or by email. Never
          share a PIN or one-time code.
        </p>
        <p>
          If a bank debit appears but the browser times out, do not pay again. Send the evidence and ask the
          team to verify the transfer.
        </p>
        <div className="row">
          <More
            href={message(
              'Hello, please help verify my SS Code Hub transfer. I will attach the payment screenshot.',
            )}
            external
          >
            WhatsApp support
          </More>
          <a className="text-link" href={`mailto:${studio.email}`}>
            Email support <ArrowRight size={16} />
          </a>
        </div>
      </>
    ),
  },
];
export default function Guide() {
  return (
    <article className="client-book">
      <div className="book-cover">
        <div className="wrap">
          <Pic id="handbook" alt="Orange SS Code Hub Client Guide handbook" eager />
          <div>
            <span className="mono">
              <BookOpen size={16} /> Studio handbook
            </span>
            <h1>Client guide</h1>
            <p className="deck">How to choose a service, agree on the work and check a payment or order.</p>
            <div className="actions">
              <a className="btn" href="#access">
                Start reading <ArrowDown size={17} />
              </a>
              <Print />
            </div>
          </div>
        </div>
      </div>
      <div className="wrap guide-pages space">
        <nav aria-label="Guide chapters">
          <div className="mono">Contents</div>
          {chapters.map(({ id, title }, i) => (
            <a key={id} href={`#${id}`}>
              <span>{pad(i + 1)}</span>
              {title}
            </a>
          ))}
          <a href="/faq">
            Frequently asked questions <ArrowRight size={16} />
          </a>
        </nav>
        <div>
          {chapters.map(({ id, title, body }, i) => (
            <section id={id} key={id}>
              <span className="mono">Chapter {pad(i + 1)}</span>
              <h2>{title}</h2>
              {body}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
