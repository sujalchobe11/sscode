'use client';
import { useState, useEffect } from 'react';
import { Bell, Check, Database, FormInput, Mail, Play, RotateCcw } from 'lucide-react';
import { More } from '@/ui/common';

const stages = [
  ['Enquiry form', 'Customer submits', FormInput],
  ['CRM record', 'Firestore sync', Database],
  ['Team alert', 'Assign owner', Bell],
  ['Auto reply', 'Email customer', Mail],
] as const;
const log = [
  'Run a sample enquiry. No customer data is used.',
  'A request for a quote enters the form.',
  'A new lead is added to the sales queue.',
  'The sales inbox receives an assignment.',
  'A confirmation email completes the example.',
];
export function Flow() {
  const [step, run] = useState(0);
  const playing = step > 0 && step < 4;
  useEffect(() => {
    if (playing) {
      const t = setTimeout(() => run(step + 1), 1200);
      return () => clearTimeout(t);
    }
  }, [step, playing]);
  return (
    <div className="wrap flow-lab">
      <div className="auto-toolbar spread">
        <span className="mono">Lead routing · Demo</span>
        <button className="btn" type="button" disabled={playing} onClick={() => run(1)}>
          {playing ? 'Running…' : step === 4 ? 'Run again' : 'Run example'}
          {step === 4 ? <RotateCcw size={16} /> : <Play size={15} />}
        </button>
      </div>
      <div className="node-field">
        <div className="node-list">
          {stages.map(([title, desc, Icon], i) => (
            <div key={title} className={`node ${step > i ? 'fired' : ''} ${step === i + 1 ? 'current' : ''}`}>
              <span>{step > i ? <Check size={20} /> : <Icon size={20} />}</span>
              <div>
                <h2>{title}</h2>
                <p>{desc}</p>
              </div>
              {i < 3 && <i />}
            </div>
          ))}
        </div>
      </div>
      <div className="auto-log">
        <span className="mono">0{step}/04</span>
        <p role="status">{log[step]}</p>
      </div>
    </div>
  );
}
export function Savings() {
  const [items, setItems] = useState(25);
  const [minutes, setMinutes] = useState(8);
  return (
    <section className="hours dark">
      <div className="wrap space">
        <div>
          <h2>Count the minutes.</h2>
          <p>
            Estimate time spent on a repeated task over five working days. Subtract any review work when
            planning your automation.
          </p>
          <label htmlFor="items">
            Times per day <b>{items}</b>
          </label>
          <input
            id="items"
            type="range"
            min="1"
            max="200"
            value={items}
            onChange={(e) => setItems(+e.target.value)}
          />
          <label htmlFor="minutes">
            Minutes per task <b>{minutes}</b>
          </label>
          <input
            id="minutes"
            type="range"
            min="1"
            max="60"
            value={minutes}
            onChange={(e) => setMinutes(+e.target.value)}
          />
        </div>
        <div>
          <span className="mono">Manual effort per week</span>
          <output htmlFor="items minutes">
            {Number(((items * minutes * 5) / 60).toFixed(1))} <small>hrs</small>
          </output>
          <More href="/contact?service=Business%20automation">Discuss this workflow</More>
        </div>
      </div>
    </section>
  );
}
