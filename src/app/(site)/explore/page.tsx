import { ArrowDownRight, FolderOpen } from 'lucide-react';
import { collections, meta } from '@/lib/directory';
import { pad } from '@/lib/studio';
import { Dot, Pic } from '@/ui/common';
import { Directory } from './directory';
import './index.css';

export const metadata = meta('/explore', 'Explore the studio');
export default function Explore() {
  return (
    <>
      <section className="archive-head">
        <div className="wrap archive-intro">
          <div className="archive-copy">
            <div className="mono">
              <FolderOpen size={16} /> SS Code Hub <span>/</span> Directory
            </div>
            <h1>
              Explore
              <Dot />
            </h1>
            <p className="deck">Find a service, look inside a project or work directly with the studio.</p>
            <nav aria-label="Directory sections" className="drawer-links">
              {collections.map(([key, title], i) => (
                <a href={`#${key}`} key={key}>
                  <span className="mono">{pad(i + 1)}</span>
                  {title}
                  <ArrowDownRight size={22} />
                </a>
              ))}
            </nav>
          </div>
          <figure className="archive-object" aria-hidden="true">
            <Pic id="archive" eager />
            <i />
            <i />
            <i />
            <i />
            <div className="archive-barcode">
              <b />
              <span className="mono">SS–IN / 431001</span>
            </div>
          </figure>
        </div>
      </section>
      <Directory />
    </>
  );
}
