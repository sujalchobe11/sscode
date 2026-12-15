import { Suspense } from 'react';
import { meta } from '@/lib/directory';
import Checkout from './checkout';
import CheckoutQuery from './checkout-query';
import './checkout.css';

export const metadata = meta('/pay', 'Project checkout — pay by UPI');
export default function PaymentPage() {
  return (
    <div className="checkout-hall">
      <Suspense fallback={<Checkout />}>
        <CheckoutQuery />
      </Suspense>
    </div>
  );
}
