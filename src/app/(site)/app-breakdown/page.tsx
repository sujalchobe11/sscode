import { Download, Smartphone } from 'lucide-react';
import { meta } from '@/lib/directory';
import { More } from '@/ui/common';
import Allocation from './allocation';
import './allocation.css';

export const metadata = meta('/app-breakdown', 'Mobile app development percentage breakdown');
export default function AppBreakdown() {
  return (
    <article className="alloc">
      <div className="wrap">
        <div className="alloc-title">
          <a href="/plans" className="mono">
            <Smartphone size={16} /> Mobile plans &nbsp; / &nbsp; Value allocation
          </a>
          <h1>App breakdown</h1>
          <p>
            See each feature’s share of a complete mobile app plan. Select a row to inspect it in the chart.
          </p>
        </div>
        <Allocation />
        <div className="alloc-out">
          <a href="/assets/docs/app%20Development%20Percentage.pdf" className="btn" download>
            App breakdown PDF
            <Download size={17} />
          </a>
          <More href="/plans">Plans & pricing</More>
          <More href="/web-breakdown">Web breakdown</More>
        </div>
      </div>
    </article>
  );
}
