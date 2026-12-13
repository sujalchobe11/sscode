import { useCallback, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { Clients, Header, Hero, PerformanceTargets } from './components/Opening'
import { Engineering, Services } from './components/Engineering'
import { Showcase } from './components/Showcase'
import { Plans } from './components/Plans'
import { Careers, Footer, Studio } from './components/Studio'
import { Panels } from './components/Panels'
import { Faq } from './components/Faq'

export default function App() {
  const [serviceIndex, setServiceIndex] = useState(0)

  const inspectService = useCallback((index: number) => {
    setServiceIndex(index)
    const section = document.getElementById('services')
    section?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <Panels>
        <div id="home">
          <a className="skip" href="#main">
            Skip to content
          </a>
          <Header />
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
          <Footer />
        </div>
      </Panels>
    </MotionConfig>
  )
}
