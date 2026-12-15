'use client';
import { useSearchParams } from 'next/navigation';
import Composer from '@/ui/composer';

export default function ContactComposer() {
  const searchParams = useSearchParams();
  const raw = searchParams.get('service');
  const subject = raw ? raw.slice(0, 80) : undefined;
  return <Composer key={subject ?? ''} subject={subject} />;
}
