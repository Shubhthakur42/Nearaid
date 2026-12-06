import { useEffect } from 'react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Hero } from './sections/Hero';
import { ProblemSection } from './sections/ProblemSection';
import { HowItWorksSection } from './sections/HowItWorksSection';
import { FeaturesSection } from './sections/FeaturesSection';
import { TwoModesSection } from './sections/TwoModesSection';
import { TrustSafetySection } from './sections/TrustSafetySection';
import { FaqSection } from './sections/FaqSection';
import { FinalCtaSection } from './sections/FinalCtaSection';

export function Home({ isBackground = false }) {
  useEffect(() => {
    if (!isBackground) {
      document.title = 'NearAid — Community emergency response with clear accountability';
    }
  }, [isBackground]);

  return (
    <PublicLayout>
      <Hero />
      <ProblemSection />
      <HowItWorksSection />
      <FeaturesSection />
      <TwoModesSection />
      <TrustSafetySection />
      <FaqSection />
      <FinalCtaSection />
    </PublicLayout>
  );
}
