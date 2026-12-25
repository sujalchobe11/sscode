import { ShoppingBag } from 'lucide-react';
import { meta } from '@/lib/directory';
import { Action, More, Pic } from '@/ui/common';
import OrderFlow from './order';
import './commerce.css';

export const metadata = meta('/ecommerce-development', 'Custom e-commerce website development');
export default function Commerce() {
  return (
    <article className="commerce">
      <div className="commerce-hero">
        <figure>
          <Pic id="commerce" alt="Chocolate cake topped with cherries on a silver stand" eager />
        </figure>
        <div className="shop-copy">
          <a className="mono" href="/services">
            <ShoppingBag size={16} /> E-commerce development
          </a>
          <h1>
            From browse
            <br />
            to <em>checkout.</em>
          </h1>
          <p>
            Online stores for independent retailers, makers and growing brands. We connect your catalogue,
            payments and order desk in one custom website.
          </p>
          <div className="actions">
            <Action href="/contact?service=E-commerce">Build a store</Action>
            <More href="#try">Try a product flow</More>
          </div>
        </div>
      </div>
      <OrderFlow />
    </article>
  );
}
