import { meta } from '@/lib/directory';
import Checkout from './checkout';
import './checkout.css';

export const metadata = meta('/pay', 'Project checkout — pay by UPI');
export default async function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string; track?: string }>;
}) {
  const { tier, track } = await searchParams;
  const plan =
    typeof tier === 'string' && /^[0-2]$/.test(tier) ? Number(tier) + (track === 'app' ? 3 : 0) : undefined;
  return (
    <div className="checkout-hall">
      <Checkout initial={plan} />
    </div>
  );
}
