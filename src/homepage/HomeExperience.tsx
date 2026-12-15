'use client';
import { useCallback, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Clients, Hero, PerformanceTargets } from './components/Opening';
import { Engineering, Services } from './components/Engineering';
import { Showcase } from './components/Showcase';
import { Plans } from './components/Plans';
import { Careers, Studio } from './components/Studio';
import { Panels } from './components/Panels';
import { Faq } from './components/Faq';
import { usePanel } from './lib/ui';
import Header from '@/ui/header';
import Footer from '@/ui/footer';
import { ChromeActionsContext } from '@/ui/actions';
import './index.css';
import '@/ui/chrome.css';
import '@/ui/home-chrome.css';

function Experience() {
  const show = usePanel();
  const [serviceIndex, setServiceIndex] = useState(0);
  const inspectService = useCallback((index: number) => {
    setServiceIndex(index);
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
  }, []);
  // The shared header/footer keep navigating to the standalone pages everywhere
  // else. On the homepage they open the project brief and UPI panels instead.
  const actions = useMemo(
    () => ({
      start: () => show({ kind: 'brief' }),
      pay: () => show({ kind: 'checkout', advance: true }),
    }),
    [show],
  );
  return (
    <ChromeActionsContext.Provider value={actions}>
      <MotionConfig reducedMotion="user">
        <div id="home">
          <a className="skip" href="#main">
            Skip to content
          </a>
          <div className="page-body">
            <div className="studio-chrome chrome-head">
              <Header />
            </div>
            <main id="main">
              <Hero onInspectService={inspectService} />
              <div className="bg-plain">
                <PerformanceTargets />
              </div>
              <Clients />
              <Engineering />
              <Services chosen={serviceIndex} onChoose={setServiceIndex} />
              <Showcase />
              <Plans />
              <Faq />
              <Studio />
              <Careers />
            </main>
          </div>
          <div className="studio-chrome">
            <Footer />
          </div>
        </div>
      </MotionConfig>
    </ChromeActionsContext.Provider>
  );
}

export default function HomeExperience() {
  return (
    <Panels>
      <Experience />
    </Panels>
  );
}
