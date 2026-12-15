import { ArrowLeft, Download } from 'lucide-react';
import { meta } from '@/lib/directory';
import { More } from '@/ui/common';
import Ledger from './ledger';
import './ledger.css';

export const metadata = meta('/web-breakdown', 'Web development feature percentages');
export default function Breakdown() {
  return (
    <article className="wrap web-ledger">
      <div className="ledger-nav">
        <a href="/plans" className="text-link">
          <ArrowLeft size={17} /> Plans & pricing
        </a>
        <More href="/app-breakdown">App breakdown</More>
      </div>
      <h1>Web plan breakdown</h1>
      <p className="deck">
        How the studio divides each plan’s value between features. These are proportions of the scope, not
        standalone prices.
      </p>
      <Ledger />
      <div className="ledger-bottom">
        <div>
          <h2>Keep a copy.</h2>
          <p>All three web plans in the studio’s original document.</p>
        </div>
        <a className="btn" download href="/assets/docs/web%20Development%20Percentage.pdf">
          Download PDF <Download size={17} />
        </a>
      </div>
    </article>
  );
}
