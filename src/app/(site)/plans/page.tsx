import { meta } from '@/lib/directory';
import { Dot, More } from '@/ui/common';
import Pricing from './pricing';
import './pricing.css';

export const metadata = meta('/plans');
export default function Plans() {
  return (
    <section className="wrap price-plans">
      <div className="price-mast">
        <h1>
          Plans & pricing
          <Dot />
        </h1>
        <p className="deck">
          Start with a scope. We’ll confirm the features, timeline and total in writing before you pay.
        </p>
      </div>
      <Pricing />
      <div className="plans-support">
        <h2>Already have a quote?</h2>
        <div className="row">
          <More href="/pay">Pay an advance</More>
          <More href="/refund-policy">Refund policy</More>
        </div>
      </div>
    </section>
  );
}
