import { MapPin, Phone } from 'lucide-react';
import { local, meta, origin } from '@/lib/directory';
import { phone, tel } from '@/lib/studio';
import { More, Pic, Start, WorkPic } from '@/ui/common';
import { IndiaTime } from '@/ui/tools';
import './local.css';

export const metadata = meta(local, 'Web development in Chhatrapati Sambhajinagar (Aurangabad)');
const place = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'SS Code Hub',
  url: `${origin}${local}`,
  telephone: '+917507156183',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Chhatrapati Sambhajinagar',
    addressCountry: 'IN',
    addressRegion: 'Maharashtra',
    postalCode: '431001',
  },
  areaServed: ['Chhatrapati Sambhajinagar', 'Pune', 'Mumbai', 'India'],
};
export default function Local() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(place) }} />
      <section className="city-poster">
        <Pic id="city" alt="Front view of Bibi Ka Maqbara in Chhatrapati Sambhajinagar" eager />
        <div className="wrap">
          <div className="city-location mono">
            <MapPin size={15} />
            Maharashtra, India <span>/</span>
            <IndiaTime />
          </div>
          <div>
            <h1>
              <span>Web development in</span> Chhatrapati
              <br /> Sambhajinagar.
            </h1>
            <div className="actions">
              <Start service="Web development" kind="paper">
                Book a consultation
              </Start>
              <a className="text-link" href={tel}>
                <Phone size={17} />
                {phone}
              </a>
            </div>
          </div>
        </div>
      </section>
      <div className="city-caption wrap">
        <span>Bibi Ka Maqbara</span>
        <span>
          Photo:{' '}
          <a
            href="https://commons.wikimedia.org/wiki/File:Aurangabad,_Bibi_Ka_Maqbara,_mausoleo_per_la_prima_moglie_di_aurangzaeb_Dilras_Banu_Begum,_1660-69_ca.,_corpo_centrale_e_minareti_04.jpg"
            target="_blank"
            rel="noreferrer"
          >
            Sailko
          </a>{' '}
          ·{' '}
          <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">
            CC BY 3.0
          </a>{' '}
          · Resized and toned
        </span>
      </div>
      <section className="wrap local-prose space">
        <div>
          <div className="mono">19.8762° N / 75.3433° E</div>
          <h2>Local by design.</h2>
        </div>
        <div>
          <p className="lede">
            Our studio is based in Chhatrapati Sambhajinagar, formerly Aurangabad. You work with Swapnil
            Shinde and Rushikesh Gavhane from the first call.
          </p>
          <div className="prose">
            <p>
              For a manufacturer in Waluj, a good website might open with a product catalogue and a request
              for a quotation. For a bakery, it might be a short route from a cake photo to a WhatsApp order.
            </p>
            <p>
              We build the pages, store, Flutter app or internal portal around that action. Local address data
              and geographic markup help search engines understand where you operate. We check the experience
              on a phone before release.
            </p>
          </div>
          <More href="/web-development">Our web development service</More>
        </div>
      </section>
      <section className="regional-work">
        <div className="wrap space">
          <h2>Made for this city.</h2>
          <div>
            <a href="/showcase#techvortex">
              <WorkPic id="techvortex" title="Tech Vortex event site" />
              <h3>CSMSS · Tech Vortex 2K26</h3>
              <p>Event discovery and registration for the Electronics & VLSI Department.</p>
            </a>
            <a href="/showcase#smiley">
              <WorkPic id="smiley" title="Smiley Bakers website" />
              <h3>Smiley Bakers</h3>
              <p>A local catalogue with directions and quick access to delivery channels.</p>
            </a>
          </div>
        </div>
      </section>
      <div className="wrap space local-reach">
        <h2>Beyond the city centre.</h2>
        <div>
          <p>
            We serve Shendra MIDC, Chikalthana, Waluj and AURIC, and work remotely with teams in Pune, Mumbai
            and across India. A defined web scope typically takes 5–10 days. We confirm your timeline in
            writing.
          </p>
          <div className="actions">
            <More href="/contact">Talk to the team</More>
            <More href="https://www.google.com/maps/search/?api=1&query=19.8762,75.3433" external>
              City map
            </More>
          </div>
        </div>
      </div>
    </>
  );
}
