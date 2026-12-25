import { meta } from '@/lib/directory';
import { projects, pad } from '@/lib/studio';
import { Dot, More } from '@/ui/common';
import Gallery from './gallery';
import './gallery.css';

// The showcase features a single project: ϑbsi (Obsi AI).
const featured = projects.filter((project) => project.id === 'obsi');

export const metadata = meta('/showcase', 'Showcase Lab — ϑbsi (Obsi AI)');
export default function Showcase() {
  return (
    <section className="wrap portfolio">
      <div className="portfolio-title">
        <h1>
          Showcase Lab
          <Dot /> <sup className="mono">({pad(featured.length)})</sup>
        </h1>
        <More href="/services">Explore services</More>
      </div>
      <Gallery />
    </section>
  );
}
