'use client';
import { useState } from 'react';
import { ArrowRight, Check, Minus, Plus, RotateCcw } from 'lucide-react';
import { formatINR } from '@/lib/studio';
import { Pic } from '@/ui/common';
const steps = [
  [
    'Catalogue',
    'Structured Product and Offer data gives search engines the name, price and availability of each item. A mobile customer can compare options without losing their place.',
  ],
  [
    'Cart',
    'The cart recalculates as quantities change. At checkout, the server checks available stock and prices again before opening a payment gateway.',
  ],
  [
    'Payment',
    'Razorpay checkout can handle UPI, Google Pay, PhonePe, Paytm, cards and net banking. The order desk waits for payment verification before moving an order forward.',
  ],
  [
    'Order tracking',
    'A signed-in customer can follow order status as staff update it. A custom store avoids a separate platform commission; gateway and usage fees can still apply.',
  ],
];
export default function OrderFlow() {
  const [stage, set] = useState(0);
  const [large, size] = useState(false);
  const [qty, change] = useState(1);
  const [mode, pick] = useState('UPI');
  const price = large ? 1450 : 820;
  return (
    <section id="try" className="wrap shop-demo space">
      <div className="flow-note">
        <div className="mono">Storefront walkthrough / 0{stage + 1}</div>
        <h2>
          One order,
          <br />
          four moments.
        </h2>
        {steps.map(([title, body], i) => (
          <div key={title}>
            <button onClick={() => set(i)} aria-expanded={stage === i}>
              {title}
              {stage === i ? <Minus size={18} /> : <Plus size={18} />}
            </button>
            <p hidden={stage !== i}>{body}</p>
          </div>
        ))}
      </div>
      <div className="shop-window">
        <div className="order-receipt">
          <div className="spread mono">
            <span>Bakery example</span>
            <span>No real orders</span>
          </div>
          <div className="basket-item">
            <Pic id="commerce" />
            <div>
              <h3>Black Forest</h3>
              <p>
                {large ? '1 kg' : '500 g'} · {formatINR(price)} each
              </p>
            </div>
          </div>
          <div className="order-select" aria-live="polite">
            {stage === 0 && (
              <>
                <p>Choose a size</p>
                <div className="row">
                  {['500 g', '1 kg'].map((v, i) => (
                    <button key={v} aria-pressed={large === !!i} onClick={() => size(!!i)}>
                      {v}
                    </button>
                  ))}
                </div>
              </>
            )}
            {stage === 1 && (
              <div className="spread">
                <p>Quantity</p>
                <div className="row">
                  <button aria-label="Remove one" disabled={qty === 1} onClick={() => change(qty - 1)}>
                    <Minus size={17} />
                  </button>
                  {qty}
                  <button aria-label="Add one" disabled={qty === 10} onClick={() => change(qty + 1)}>
                    <Plus size={17} />
                  </button>
                </div>
              </div>
            )}
            {stage === 2 && (
              <>
                <p>Payment method</p>
                <div className="row">
                  {['UPI', 'Card', 'Net banking'].map((v) => (
                    <button key={v} aria-pressed={mode === v} onClick={() => pick(v)}>
                      {v}
                    </button>
                  ))}
                </div>
              </>
            )}
            {stage === 3 && (
              <>
                <p className="row">
                  <Check size={18} /> Preparing for pickup
                </p>
                <p className="tiny muted">
                  Example status after {mode} verification · {qty} item{qty > 1 ? 's' : ''}
                </p>
              </>
            )}
          </div>
          <div className="spread">
            <span>Subtotal</span>
            <strong>{formatINR(price * qty)}</strong>
          </div>
          <button
            className="btn"
            type="button"
            onClick={() => {
              if (stage === 3) {
                change(1);
                size(false);
                pick('UPI');
              }
              set((stage + 1) % 4);
            }}
          >
            {['Add to cart', 'Preview checkout', 'Preview order tracking', 'Start again'][stage]}
            {stage === 3 ? <RotateCcw size={17} /> : <ArrowRight size={17} />}
          </button>
        </div>
      </div>
    </section>
  );
}
