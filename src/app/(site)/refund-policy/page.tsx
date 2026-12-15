import { meta } from '@/lib/directory';
import { More } from '@/ui/common';
import { message, studio } from '@/lib/studio';
import Estimate from './estimate';
import './refund.css';

export const metadata = meta('/refund-policy', 'Deposit refund & cancellation policy');
export default function Refund() {
  return (
    <article className="refund-policy">
      <div className="refund-window">
        <div className="wrap">
          <div>
            <div className="mono">Payments / Cancellation</div>
            <h1>Refund policy</h1>
            <p>Cancel within 24 hours of your deposit to be eligible for a 50% refund of that deposit.</p>
          </div>
          <div className="refund-dial" aria-hidden="true">
            <strong>24</strong>
            <span>hours</span>
          </div>
        </div>
      </div>
      <div className="wrap space refund-body">
        <div>
          <h2>How to cancel</h2>
          <p>
            Send your order ID, payment reference and deposit time to the studio in writing. Include your
            payment screenshot so the team can verify the transaction.
          </p>
          <p>
            After 24 hours, the deposit is non-refundable because engineering time has been allocated.
            Eligible refunds return to the original payment source in 5–7 business days.
          </p>
          <p>
            Check the cancellation clause in your signed agreement. If it differs from the published deposit
            policy, ask for written clarification before paying.
          </p>
          <div className="actions">
            <More
              href={message(
                'Hello, I would like to cancel my SS Code Hub project. My order ID and deposit time are: ',
              )}
              external
            >
              Request cancellation
            </More>
            <a className="text-link" href={`mailto:${studio.email}?subject=Deposit%20cancellation`}>
              Email support
            </a>
          </div>
          <More href="/terms#clause-4">Read the payment terms</More>
        </div>
        <Estimate />
      </div>
    </article>
  );
}
