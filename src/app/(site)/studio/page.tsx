import { ArrowUpRight } from 'lucide-react';
import { meta } from '@/lib/directory';
import { More, Start } from '@/ui/common';
import Process from './process';
import './studio.css';

export const metadata = meta('/studio', 'Studio delivery process');
export default function Studio() {
  return (
    <>
      <div className="wrap process-head">
        <h1>How we work</h1>
        <a className="text-link" href="/about">
          Meet the team <ArrowUpRight size={18} />
        </a>
      </div>
      <Process />
      <section className="wrap space subgrid studio-hand">
        <h2>What changes hands?</h2>
        <div>
          <p className="lede">
            At handover, the project belongs to you. We walk through the source, the accounts it runs on and
            the places your team can make changes.
          </p>
          <ul className="rules">
            <li>
              <b>01</b> Custom source code and approved designs
            </li>
            <li>
              <b>02</b> Hosting, domain and admin access where applicable
            </li>
            <li>
              <b>03</b> A written summary of the agreed support window
            </li>
          </ul>
          <div className="actions">
            <Start />
            <More href="/terms">Read project terms</More>
          </div>
        </div>
      </section>
    </>
  );
}
