import { ArrowUpRight, MapPin } from 'lucide-react';
import { meta, sections, label, local } from '@/lib/directory';
import { pad } from '@/lib/studio';
import { Dot, More, Pic } from '@/ui/common';
import './services.css';

export const metadata = meta('/services', 'Web, app & software development services');
const work = [
  ['browser', 'Fast, searchable sites built around the people visiting them.'],
  ['mobile', 'One Flutter codebase, from an early prototype to both stores.'],
  ['commerce', 'Catalogues, UPI checkout and order tracking for independent retailers.'],
  ['system', 'Dashboards for teams that have outgrown their spreadsheets.'],
  ['alpha', 'Assistants that work with your documents, images and voice.'],
  ['relay', 'Move leads, receipts and reports between the tools you use.'],
];
export default function Services() {
  return (
    <div className="wrap service-catalog">
      <div className="svc-top">
        <h1>
          What we build
          <Dot />
        </h1>
        <div>
          <p className="deck">
            Six engineering services, with one team responsible for the work from design to launch.
          </p>
          <More href="/contact">Talk to the founders</More>
        </div>
      </div>
      <div className="svc-rail mono">
        <span>Services</span>
        <span>01 — 06</span>
      </div>
      <div className="svc-grid">
        {work.map(([id, desc], i) => {
          const path = sections.Services[i];
          return (
            <a key={id} href={path}>
              <div className={`svc-art svc-${id}`}>
                <Pic id={id} eager={i < 3} />
                <span className="mono">{pad(i + 1)}</span>
              </div>
              <h2>
                {label(path)}
                <ArrowUpRight size={23} />
              </h2>
              <p>{desc}</p>
            </a>
          );
        })}
      </div>
      <a href={local} className="svc-location">
        <Pic id="city" alt="" sizes="(max-width: 630px) 100vw, 20vw" />
        <div>
          <span className="mono">
            <MapPin size={15} /> Local services
          </span>
          <h2>Web development in Chhatrapati Sambhajinagar</h2>
        </div>
        <ArrowUpRight />
      </a>
    </div>
  );
}
