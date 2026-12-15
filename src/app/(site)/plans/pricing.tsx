'use client';
import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { brief, comparison, formatINR, offerings, tiers } from '@/lib/studio';
import { Action } from '@/ui/common';

function Stack({ level }: { level: number }) {
  return (
    <svg width="66" height="62" viewBox="0 0 66 62" aria-hidden="true">
      {Array.from({ length: level + 1 }, (_, i) => (
        <g
          key={i}
          transform={`translate(1 ${28 - i * 13})`}
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
        >
          <path d="M2 15L32 30L62 15V18L32 33L2 18Z" fill="currentColor" />
          <path d="M2 15L32 0L62 15L32 30Z" fill={i === level ? '#ff591f' : '#f5f5f2'} />
        </g>
      ))}
    </svg>
  );
}
export default function Pricing() {
  const [app, choose] = useState(false);
  const product = app ? 'App' : 'Web';
  return (
    <>
      <div className="plans-switch">
        <div className="switch" role="group" aria-label="Plan family">
          {['Web development', 'App development'].map((v, i) => (
            <button key={v} aria-pressed={app === !!i} onClick={() => choose(!!i)}>
              {v}
            </button>
          ))}
        </div>
        <a href={app ? '/app-breakdown' : '/web-breakdown'} className="text-link">
          {product} feature breakdown <ArrowRight size={17} />
        </a>
      </div>
      <div key={product} className="plans-ledger">
        {tiers.map(({ name, price, audience }, i) => (
          <section key={name}>
            <div className="spread">
              <h2>{name}</h2>
              <Stack level={i} />
            </div>
            <p>{audience}</p>
            <div className="tier-price">{price ? formatINR(price) : 'Custom quote'}</div>
            <Action href={brief(`${product} development · ${name}`)} kind={i === 1 ? 'hot' : ''}>
              {price ? `Choose ${name}` : 'Request a quote'}
            </Action>
            <ul>
              {offerings(app)[i].map((point) => (
                <li key={point}>
                  <Check size={16} />
                  {point}
                </li>
              ))}
            </ul>
            <a className="text-link" href={`/pay?track=${app ? 'app' : 'web'}&tier=${i}`}>
              Pay {price ? 'for this plan' : 'agreed quote'} <ArrowRight size={15} />
            </a>
          </section>
        ))}
      </div>
      <div className="scope-compare">
        <h2>Compare {product.toLowerCase()} plans</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">Scope</th>
              {tiers.map((t) => (
                <th scope="col" key={t.name}>
                  {t.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparison(app).map(([title, ...spec]) => (
              <tr key={title}>
                <th scope="row">{title}</th>
                {spec.map((value, i) => (
                  <td key={i}>{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          The signed scope takes priority. Domains, payment fees and usage charges depend on the project and
          its providers.
        </p>
      </div>
    </>
  );
}
