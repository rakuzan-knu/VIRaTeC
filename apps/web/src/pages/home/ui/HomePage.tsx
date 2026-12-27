import { lazy, Suspense } from 'react';
import { SiteHeader } from '@/widgets/site-header';
import { PageLayout } from '@/widgets/page-layout';
import { PageSections } from '@/widgets/page-sections';
import { SiteFooter } from '@/widgets/site-footer';
import { HeroSection } from './HeroSection';
import { LEARNING_ENABLED } from '@/shared/config/features';
import { useSeo } from '@/shared/lib';

const AboutSection = lazy(async () => ({ default: (await import('./AboutSection')).AboutSection }));
const ResearchSection = lazy(async () => ({
  default: (await import('./ResearchSection')).ResearchSection,
}));
const PublicationsSection = lazy(async () => ({
  default: (await import('./PublicationsSection')).PublicationsSection,
}));
const LearningSection = lazy(async () => ({
  default: (await import('./LearningSection')).LearningSection,
}));
const GetInvolvedSection = lazy(async () => ({
  default: (await import('./GetInvolvedSection')).GetInvolvedSection,
}));

export function HomePage() {
  useSeo();

  return (
    <PageLayout header={<SiteHeader />} footer={<SiteFooter />} intro={<HeroSection />}>
      <Suspense fallback={<div className="min-h-screen" />}>
        <PageSections
          page="HOME"
          sections={{
            about: <AboutSection />,
            research: <ResearchSection />,
            publications: <PublicationsSection />,
            learning: LEARNING_ENABLED ? <LearningSection /> : null,
            getInvolved: <GetInvolvedSection />,
          }}
        />
      </Suspense>
    </PageLayout>
  );
}
