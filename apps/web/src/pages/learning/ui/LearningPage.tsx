import { useIsAuthenticated } from '@/entities/session';
import { ROUTES } from '@/shared/config/routes';
import { useSeo } from '@/shared/lib';
import {
  LearningDashboard,
  useLearningDashboard,
  useLearningPageMessages,
} from '@/widgets/learning-dashboard';
import { PageIntro } from '@/widgets/page-intro';
import { PageLayout } from '@/widgets/page-layout';
import { SiteFooter } from '@/widgets/site-footer';
import { SiteHeader } from '@/widgets/site-header';
import { Achievements } from './Achievements';
import { HowItWorks } from './HowItWorks';
import { SignInCard } from './SignInCard';
import { UnitGrid } from './UnitGrid';

export function LearningPage() {
  const t = useLearningPageMessages();
  const signedIn = useIsAuthenticated();
  const dashboard = useLearningDashboard();
  const { units, target, streak, ready } = dashboard;
  useSeo(t.documentTitle, { description: t.documentDescription });

  return (
    <PageLayout
      header={<SiteHeader />}
      footer={<SiteFooter />}
      intro={
        <PageIntro
          breadcrumb={[
            { label: t.breadcrumb[0] ?? '', to: ROUTES.TEACHING_LEARNING },
            t.breadcrumb[1] ?? '',
          ]}
          title={t.title}
          accent={t.accent}
          description={t.description}
          className="lg:pb-12"
        />
      }
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-5 pt-6 pb-20 text-text-primary lg:px-[85px]">
        {signedIn ? <LearningDashboard dashboard={dashboard} /> : <SignInCard />}
        <UnitGrid units={units} current={signedIn ? (target?.index ?? null) : null} />
        {signedIn && ready ? <Achievements units={units} streak={streak} /> : null}
        <HowItWorks />
      </div>
    </PageLayout>
  );
}
