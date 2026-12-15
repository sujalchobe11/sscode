'use client';
import { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { pad, timeline } from '@/lib/studio';

const outcomes = [
  'An agreed feature list, delivery window and quote',
  'A clickable layout for the most important journey',
  'A private staging link you can test',
  'A reviewed build and a list of resolved issues',
  'A live product, source files and account access',
];
function Drawing({ step }: { step: number }) {
  return (
    <svg
      className="stage-drawing"
      aria-hidden="true"
      viewBox="0 0 420 290"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
    >
      <path opacity=".3" strokeDasharray="4 6" d="M10 145H410M210 10V280" />
      <g stroke="#2f352e">
        {step === 0 && (
          <>
            {Array.from({ length: 9 }, (_, i) => (
              <ellipse key={i} cx={158 + i * 13} cy="145" rx="78" ry="110" />
            ))}
            <circle fill="#ff591c" cx="210" cy="145" r="13" />
          </>
        )}
        {step === 1 &&
          [0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} transform={`translate(${64 + i * 21} ${116 - i * 16})`}>
              <rect width="188" height="131" fill={i === 3 ? '#ff591c' : '#e4e6db'} />
              <path d="M0 20H188M53 20V131M74 43H160M74 56H122" />
              <path fill="#ff591c" d="M74 86h45v24H74z" />
            </g>
          ))}
        {step === 2 &&
          Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={`translate(210 ${201 - i * 23})`}>
              <path fill={i === 2 ? '#ff591c' : '#e4e6db'} d="M-127 0L0 -62L127 0L0 62Z" />
              <path d="M-127 1V10L0 73L127 10V1M0 63V73" fill="#21241f" />
            </g>
          ))}
        {step === 3 && (
          <>
            <circle cx="210" cy="145" r="104" />
            {Array.from({ length: 54 }, (_, i) => (
              <path key={i} transform={`rotate(${i * 6.6667} 210 145)`} d="M210 51V70" />
            ))}
            <path d="M210 145L281 67" strokeWidth="6" stroke="#f64e11" />
            <circle cx="210" cy="145" r="12" fill="#21241f" />
          </>
        )}
        {step === 4 && (
          <>
            {Array.from({ length: 8 }, (_, i) => (
              <path key={i} transform={`translate(0 ${i * 15})`} d="M82 125L210 35L338 125" />
            ))}
            <path fill="#ff591c" d="M184 142L210 123L236 142V238L210 257L184 238Z" />
          </>
        )}
      </g>
    </svg>
  );
}
export default function Process() {
  const [stage, set] = useState(0);
  return (
    <section className="process-field" aria-label="Five stages of delivery">
      <div className="wrap">
        <div className="process-steps">
          <p className="mono">Delivery sequence / 05 stages</p>
          {timeline.map(([title], i) => (
            <button key={title} aria-pressed={i === stage} onClick={() => set(i)}>
              <span className="mono">{pad(i + 1)}</span>
              {title}
              <ArrowRight size={19} />
            </button>
          ))}
        </div>
        <div className="process-page grid-paper">
          <div className="spread">
            <span className="mono">Step {pad(stage + 1)} / 05</span>
            <div className="row">
              <button className="round-btn" onClick={() => set((stage + 4) % 5)} aria-label="Previous stage">
                <ChevronLeft size={18} />
              </button>
              <button className="round-btn" onClick={() => set((stage + 1) % 5)} aria-label="Next stage">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
          <div key={stage} aria-live="polite">
            <Drawing step={stage} />
            <h2>{timeline[stage][0]}</h2>
            <p>{timeline[stage][1]}</p>
            <div>
              <strong className="mono">Output</strong> {outcomes[stage]}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
