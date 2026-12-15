import { ArrowUpRight } from 'lucide-react';
import { meta } from '@/lib/directory';
import { mail, studio } from '@/lib/studio';
import { portalUrl } from '@/lib/portal';
import { Kicker, More, Pic } from '@/ui/common';
import { InternPortalStatus } from '@/ui/portal-action';
import './intern.css';

export const metadata = meta('/intern-login', 'Intern workspace access');
export default function Intern() {
  const signIn = portalUrl('intern');
  return (
    <div className="access-mail">
      <div className="wrap">
        <div className="access-card">
          <Pic id="pass" alt="SS Code Hub studio pass" eager />
        </div>
        <div>
          <Kicker>Studio / Onboarding</Kicker>
          <h1>Intern access</h1>
          <p className="deck">Use the email address you gave the studio during onboarding.</p>
          <InternPortalStatus candidate={signIn} />
          <a
            className="text-link"
            href={mail(
              studio.email,
              'Reissue my intern invitation',
              'Hello SS Code Hub, please resend my workspace invitation to this onboarding email address. My name and role are: ',
            )}
          >
            Request a new invitation <ArrowUpRight size={17} />
          </a>
          <div className="intern-apply">
            <span>Looking for an internship?</span>
            <More href="/careers#openings">See open roles</More>
          </div>
        </div>
      </div>
    </div>
  );
}
