import { ArrowDown, ArrowUpRight, MapPin } from 'lucide-react';
import { meta, local } from '@/lib/directory';
import { founders, pad } from '@/lib/studio';
import { Action, Dot, Kicker, More, Pic } from '@/ui/common';
import './about.css';

export const metadata = meta('/about', 'About the engineering studio & founders');
const choices = [
  ['Interface', 'Custom wireframes and components', 'Layout and styling start with the theme'],
  ['Loading', 'A sub-second target, tested on mobile', 'The theme and its plugins set the baseline'],
  [
    'Infrastructure',
    'Firebase edge delivery within its free quota',
    'Hosting and plugin costs depend on the provider',
  ],
  ['Search', 'Semantic pages with project-specific JSON-LD', 'Markup is managed by the theme or plugin'],
  [
    'Handover',
    'Custom code and account access after final payment',
    'Platform terms govern export and portability',
  ],
];
export default function About() {
  return (
    <article className="studio-about">
      <div className="wrap">
        <div className="about-title">
          <div>
            <Kicker>Studio &nbsp;/&nbsp; About us</Kicker>
            <h1>
              About the studio
              <Dot />
            </h1>
          </div>
          <div>
            <p>
              SS Code Hub is an independent software studio in Chhatrapati Sambhajinagar, India. The two
              founders you meet on day one stay with the build.
            </p>
            <a className="text-link" href="#team">
              Meet the founders <ArrowDown size={16} />
            </a>
          </div>
        </div>
        <figure className="studio-room">
          <Pic
            id="studio"
            eager
            alt="SS Code Hub lettering on a sunlit studio wall, an architectural illustration"
          />
          <figcaption className="mono">
            <MapPin size={14} /> Maharashtra, India <span>19.8762° N &nbsp; 75.3433° E</span>
          </figcaption>
        </figure>
        <section className="about-note space">
          <Kicker>Our starting point</Kicker>
          <div>
            <h2>Why should a customer have to wait for a whole theme to load just to find a phone number?</h2>
            <p className="deck">
              Kaicen and Kirki saw businesses paying to host slow sites they couldn’t easily change. They
              started SS Code Hub to write the parts a product actually needs, measure how it performs and
              hand the code to its owner.
            </p>
            <More href={local}>Our work in Chhatrapati Sambhajinagar</More>
          </div>
        </section>
      </div>
      <section className="people space" id="team">
        <div className="wrap">
          <div className="section-title">
            <h2>
              Meet the founders
              <Dot />
            </h2>
            <div className="mono">Engineering &nbsp; / &nbsp; Operations</div>
          </div>
          {founders.map((founder, i) => (
            <div className="founder" key={founder.name}>
              {i === 0 ? (
                <Pic id="founder" alt="Kaicen Filler" />
              ) : (
                <div aria-hidden="true" className="rg">
                  KC
                </div>
              )}
              <div>
                <h3>{founder.name}</h3>
                <span>{founder.role}</span>
                {founder.name === 'Kaicen Filler' && (
                  <a
                    className="text-link"
                    href="https://www.linkedin.com/in/kaicen-filler/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Kaicen Filler on LinkedIn (opens in a new tab)"
                  >
                    LinkedIn <ArrowUpRight size={16} aria-hidden />
                  </a>
                )}
              </div>
              <div>
                <p>{founder.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="wrap about-method space">
        <div className="section-title">
          <h2>Custom or off the shelf?</h2>
          <More href="/studio">See the delivery process</More>
        </div>
        <div className="method-row mono">
          <span>Decision</span>
          <span>Our approach</span>
          <span>Typical site builder</span>
        </div>
        {choices.map(([title, custom, builder]) => (
          <div className="method-row" key={title}>
            <strong>{title}</strong>
            <p>
              <span>Our approach</span>
              {custom}
            </p>
            <p>
              <span>Site builder</span>
              {builder}
            </p>
          </div>
        ))}
      </section>
      <section className="about-builds dark space">
        <div className="wrap">
          <Kicker>From the studio’s project records</Kicker>
          <div>
            {[
              [
                '0.4s',
                'Tech Vortex 2K26',
                'Reported load time for the CSMSS festival portal, where event browsing and registration work independently of the 3D scene.',
                'techvortex',
              ],
              [
                '₹0',
                'Navsacha Shanidev Temple',
                'Reported base hosting cost after moving a bilingual site in Latur from WordPress to static pages served at the edge.',
                'navsacha',
              ],
            ].map(([number, title, copy, key], i) => (
              <a href={`/showcase#${key}`} key={key}>
                <span className="mono">
                  {pad(i + 1)} / {title}
                </span>
                <strong>{number}</strong>
                <p>{copy}</p>
                <ArrowUpRight size={25} />
              </a>
            ))}
          </div>
          <Action href="/showcase" kind="paper">
            Visit Showcase Lab
          </Action>
        </div>
      </section>
    </article>
  );
}
