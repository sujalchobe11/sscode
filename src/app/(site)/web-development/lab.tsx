'use client';
import { useState } from 'react';
import { ArrowRight, Gauge, Plus } from 'lucide-react';
import { Pic } from '@/ui/common';
import { pad } from '@/lib/studio';

const planes = [
  ['Interface', 'Responsive layouts in HTML, CSS and React.'],
  ['Logic', 'Search, forms, authentication and checkout.'],
  ['Delivery', 'Assets delivered from the Firebase edge network.'],
];
export function Layers() {
  const [layer, choose] = useState(0);
  return (
    <figure className="browser-object">
      <div className="browser-plates">
        <Pic id="browser" alt="An exploded browser with interface, application and hosting layers" eager />
        {planes.map(([name], i) => (
          <button
            key={name}
            aria-pressed={layer === i}
            aria-label={`Inspect ${name.toLowerCase()}`}
            onClick={() => choose(i)}
          >
            <Plus size={16} />
          </button>
        ))}
      </div>
      <figcaption>
        <div aria-live="polite">
          <strong className="mono">
            {pad(layer + 1)} / {planes[layer][0]}
          </strong>
          <p>{planes[layer][1]}</p>
        </div>
        <button className="round-btn" aria-label="Next web layer" onClick={() => choose((layer + 1) % 3)}>
          <ArrowRight size={19} />
        </button>
      </figcaption>
    </figure>
  );
}
export function Transfer() {
  const [rate, setRate] = useState(10);
  const [weight, setWeight] = useState(3);
  const duration = (8 * weight) / rate;
  return (
    <section className="web-speed dark">
      <div className="wrap">
        <div>
          <div className="mono">
            <Gauge size={17} /> Transfer calculator
          </div>
          <h2>Every byte takes time.</h2>
          <p className="deck">
            Compress an image, remove an unused library or defer a video. Try a smaller page to see what that
            saves on a phone.
          </p>
        </div>
        <div className="transfer-console">
          <div>
            <label htmlFor="megabytes">Page weight</label>
            <output htmlFor="megabytes">{weight.toFixed(1)} MB</output>
          </div>
          <input
            id="megabytes"
            type="range"
            min="0.1"
            max="6"
            step="0.1"
            value={weight}
            onChange={(e) => setWeight(+e.target.value)}
          />
          <div>
            <label htmlFor="megabits">Connection speed</label>
            <output htmlFor="megabits">{rate} Mbps</output>
          </div>
          <input
            id="megabits"
            type="range"
            min="1"
            max="50"
            step="1"
            value={rate}
            onChange={(e) => setRate(+e.target.value)}
          />
          <div className="duration">
            <span>Transfer time</span>
            <output aria-live="polite">
              {duration.toFixed(2)}
              <small>s</small>
            </output>
          </div>
          <p className="tiny">An estimate of file transfer only, before latency, processing and rendering.</p>
        </div>
      </div>
    </section>
  );
}
