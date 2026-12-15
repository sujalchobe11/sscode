'use client';
import { useState } from 'react';
import { tiers } from '@/lib/studio';
import { appScope } from '@/lib/allocations';

const colours = ['#243f74', '#4c77c0', '#7898d7', '#528c95', '#e4673b', '#ad8a43', '#6e628b', '#354247'];
export default function Allocation() {
  const [tier, pick] = useState(0);
  const [index, inspect] = useState(-1);
  const items = appScope[tier];
  const stops = items.map(([, v], i) => {
    const start = items.slice(0, i).reduce((sum, [, value]) => sum + value, 0);
    const end = start + v;
    return `${index === -1 || index === i ? colours[i] : '#bfccde'} ${start}% ${end - 0.45}%,transparent ${end - 0.45}% ${end}%`;
  });
  return (
    <>
      <div className="alloc-switch">
        <div className="switch" role="group" aria-label="App plan">
          {tiers.map(({ name }, i) => (
            <button
              key={name}
              aria-pressed={tier === i}
              onClick={() => {
                pick(i);
                inspect(-1);
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="alloc-board" key={tier}>
        <div className="alloc-graphic" style={{ background: `conic-gradient(${stops.join(',')})` }}>
          <div aria-live="polite">
            <span className="mono">{tiers[tier].name} app</span>
            <strong>{index < 0 ? 100 : items[index][1]}%</strong>
            <p>{index < 0 ? 'Total allocation' : items[index][0]}</p>
          </div>
        </div>
        <div className="alloc-table">
          <div className="spread mono">
            <span>Included feature</span>
            <span>Share</span>
          </div>
          {items.map(([name, amount], i) => (
            <button key={name} onClick={() => inspect(index === i ? -1 : i)} aria-pressed={index === i}>
              <span style={{ background: colours[i] }} />
              {name}
              <b>{amount.toFixed(2)}%</b>
            </button>
          ))}
          <button className="total-button" onClick={() => inspect(-1)} aria-pressed={index < 0}>
            All features <b>100%</b>
          </button>
        </div>
      </div>
    </>
  );
}
