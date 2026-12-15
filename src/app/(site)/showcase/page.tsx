import { meta } from '@/lib/directory';
import { projects, pad } from '@/lib/studio';
import { Dot, More } from '@/ui/common';
import Gallery from './gallery';
import './gallery.css';

export const metadata = meta('/showcase', 'Showcase Lab — selected projects');
export default function Showcase() {
  return (
    <section className="wrap portfolio">
      <div className="portfolio-title">
        <h1>
          Showcase Lab
          <Dot /> <sup className="mono">({pad(projects.length)})</sup>
        </h1>
        <More href="/services">Explore services</More>
      </div>
      <Gallery />
    </section>
  );
}
