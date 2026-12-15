'use client';
import { useState } from 'react';
import { Check } from 'lucide-react';
import { Action, More } from '@/ui/common';

const releases = [
  [
    'Configure the Play Console listing and application ID',
    'Sign the Android App Bundle and test a release build',
    'Complete the Data safety form and content questionnaire',
    'Submit for Google Play review and coordinate rollout',
  ],
  [
    'Set up the App Store Connect record and bundle identifier',
    'Configure signing and test a build through TestFlight',
    'Prepare screenshots, privacy details and review instructions',
    'Submit for App Review and coordinate release',
  ],
];
export default function Releases() {
  const [platform, set] = useState(0);
  return (
    <section className="store-run">
      <div className="wrap space">
        <div>
          <h2>Ready for review.</h2>
          <p className="deck">
            We handle store submission on both platforms when it’s included in the agreed scope. Apple and
            Google decide approval and review times.
          </p>
          <div className="actions">
            <Action href="/app-breakdown">App plan details</Action>
            <More href="/contact?service=Mobile%20app%20development">Get a quote</More>
          </div>
        </div>
        <div>
          <div className="switch" role="group" aria-label="Release platform">
            {['Google Play', 'App Store'].map((store, i) => (
              <button key={store} aria-pressed={platform === i} onClick={() => set(i)}>
                {store}
              </button>
            ))}
          </div>
          <ul className="rules" aria-live="polite" key={platform}>
            {releases[platform].map((s) => (
              <li key={s}>
                <Check size={18} />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
