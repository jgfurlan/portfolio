import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { FiapWork } from './components/FiapWork';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { LabSection } from './components/LabSection';
import { LightboxProvider } from './components/Lightbox';
import { OpenSource } from './components/OpenSource';
import { SiteHeader } from './components/SiteHeader';
import { Work } from './components/Work';

export function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <LightboxProvider>
          <div className="grain relative min-h-dvh">
            <SiteHeader />
            <main id="main" tabIndex={-1} className="outline-none">
              <Hero />
              <Work />
              <LabSection />
              <FiapWork />
              <OpenSource />
              <About />
              <Contact />
            </main>
            <Footer />
          </div>
        </LightboxProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
