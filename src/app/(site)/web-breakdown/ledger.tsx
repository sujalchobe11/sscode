'use client';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { pad, tiers } from '@/lib/studio';
import { webScope } from '@/lib/allocations';
import { More } from '@/ui/common';

export default function Ledger() {
  const [tier, set] = useState(0);
  return (
    <div className="ledger-panel">
      <div className="ledger-select" role="group" aria-label="Web plan">
        {tiers.map((t, i) => (
          <button onClick={() => set(i)} aria-pressed={tier === i} key={t.name}>
            <span className="mono">{pad(i + 1)}</span>
            {t.name}
            <ArrowRight size={18} />
          </button>
        ))}
      </div>
      <section key={tier} className="ledger-chart" aria-live="polite">
        <div className="spread">
          <h2>{tiers[tier].name} web</h2>
          <span className="mono">{webScope[tier].length} features</span>
        </div>
        <div className="value-ruler mono" aria-hidden="true">
          {[0, 10, 20, 30].map((n) => (
            <span key={n}>{n}%</span>
          ))}
        </div>
        <ul>
          {webScope[tier].map(([label, v]) => (
            <li key={label}>
              <span>{label}</span>
              <div className="bar-measure">
                <div style={{ width: `${(v / 30) * 100}%` }} />
              </div>
              <b>{v.toFixed(2)}%</b>
            </li>
          ))}
        </ul>
        <div className="spread">
          <strong>Total allocation</strong>
          <strong>100%</strong>
        </div>
        {tier === 2 && (
          <p className="tiny muted">
            The eight rounded figures in the official document add to 100.01%. The package total is 100%.
          </p>
        )}
        <More href={`/contact?service=Web%20development%20${tiers[tier].name}`}>
          Discuss {tiers[tier].name}
        </More>
      </section>
    </div>
  );
}
