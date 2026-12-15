import { ArrowDown } from 'lucide-react';
import { meta } from '@/lib/directory';
import { studio } from '@/lib/studio';
import { Action, Dot, Kicker, More, Pic } from '@/ui/common';
import Openings from './openings';
import '@/ui/composer.css';
import './careers.css';

export const metadata = meta('/careers', 'Careers & internships');
export default function Careers() {
  return (
    <>
      <div className="join-banner">
        <div className="wrap">
          <div className="join-copy">
            <Kicker>Careers & internships</Kicker>
            <h1>
              Build with us
              <Dot />
            </h1>
            <p className="deck">
              Work on real client products alongside the founders. Join us for an internship or take on a
              freelance project.
            </p>
            <div className="actions">
              <a className="btn" href="#openings">
                View open roles <ArrowDown size={17} />
              </a>
              <More href="/intern-login">Intern access</More>
            </div>
          </div>
          <Pic id="pass" alt="SS Code Hub team pass on an orange lanyard" eager />
        </div>
      </div>
      <Openings />
      <section className="careers-life">
        <div className="wrap space">
          <div>
            <h2>
              From first review
              <br />
              to live release.
            </h2>
            <p>
              Get direct feedback on work that reaches customers. Developers test changes with the team,
              designers review the implemented screens and creators see how a launch lands. Remote and hybrid
              options depend on the role.
            </p>
          </div>
          <div>
            <h3>Don’t see your role?</h3>
            <p>
              Share your profile for future openings. The studio’s form requires a Google sign-in. You can
              also{' '}
              <a
                href={`mailto:${studio.email}?subject=Talent%20network`}
                style={{ textDecoration: 'underline' }}
              >
                email your portfolio
              </a>
              .
            </p>
            <Action href={studio.careersForm} external>
              Join the talent network
            </Action>
          </div>
        </div>
      </section>
    </>
  );
}
