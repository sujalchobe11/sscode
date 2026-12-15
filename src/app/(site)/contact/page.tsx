import { ArrowUpRight } from 'lucide-react';
import { meta } from '@/lib/directory';
import { phone, tel, studio } from '@/lib/studio';
import { Dot, Mark } from '@/ui/common';
import { IndiaTime, CopyText } from '@/ui/tools';
import Composer from '@/ui/composer';
import '@/ui/composer.css';
import './contact.css';

export const metadata = meta('/contact', 'Talk to the founders');
export default async function Contact({
  searchParams,
}: {
  searchParams: Promise<{ service?: string | string[] }>;
}) {
  const { service } = await searchParams;
  return (
    <section className="contact-desk">
      <div className="wrap">
        <div className="contact-side">
          <div className="mono">
            Contact &nbsp; / &nbsp; Chh. Sambhajinagar &nbsp; <IndiaTime />
          </div>
          <h1>
            Let’s talk
            <Dot />
          </h1>
          <p className="deck">
            Bring an idea, a sketch or a stubborn problem. Swapnil and Rushikesh will help you work out the
            scope.
          </p>
          <div className="contact-lines">
            <div>
              <a href={`mailto:${studio.email}`}>{studio.email}</a>
              <CopyText icon label="Copy studio email" value={studio.email} />
            </div>
            <a href={tel}>
              {phone} <ArrowUpRight size={22} />
            </a>
            <a href={studio.whatsapp} rel="noreferrer" target="_blank">
              WhatsApp <ArrowUpRight size={22} />
            </a>
          </div>
          <div className="contact-post">
            <Mark />
            <div>
              SS Code Hub
              <br />
              {studio.address} 431001
            </div>
          </div>
        </div>
        <div className="brief-paper">
          <Composer subject={typeof service === 'string' ? service.slice(0, 80) : undefined} />
        </div>
      </div>
    </section>
  );
}
