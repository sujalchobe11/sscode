'use client';
import { useSearchParams } from 'next/navigation';
import Checkout from './checkout';

export default function CheckoutQuery() {
  const searchParams = useSearchParams();
  const tier = searchParams.get('tier');
  const track = searchParams.get('track');
  const plan = tier && /^[0-2]$/.test(tier) ? Number(tier) + (track === 'app' ? 3 : 0) : undefined;
  return <Checkout key={plan ?? 'advance'} initial={plan} />;
}
