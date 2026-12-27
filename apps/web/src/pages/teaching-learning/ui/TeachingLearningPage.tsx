import { LEARNING_ENABLED } from '@/shared/config/features';
import { ROUTES } from '@/shared/config/routes';
import { useSeo } from '@/shared/lib';
import { PageIntro } from '@/widgets/page-intro';
import { PageLayout } from '@/widgets/page-layout';
import { SiteFooter } from '@/widgets/site-footer';
import { SiteHeader } from '@/widgets/site-header';
import { useTeachingMessages } from '../model/messages';
import { AiLearningCard } from './AiLearningCard';
import { StudentResourceCard } from './StudentResourceCard';
import { TextbookCard } from './TextbookCard';

export function TeachingLearningPage() {
  const t = useTeachingMessages();
  useSeo(t.documentTitle, { description: t.documentDescription });

  return (
    <PageLayout
      header={<SiteHeader />}
      footer={<SiteFooter />}
      intro={
        <PageIntro
          breadcrumb={[{ label: t.home, to: ROUTES.HOME }, t.documentTitle]}
          title={t.title}
          accent={t.accent}
          description={t.description}
          className="lg:pb-12"
        />
      }
    >
      <section
        aria-labelledby="teaching-lab"
        className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 pt-6 pb-20 text-text-primary lg:px-[85px]"
      >
        <div className="flex flex-col gap-2">
          <h2
            id="teaching-lab"
            className="font-display text-[32px] leading-[38px] font-medium tracking-[-0.03em] text-white lg:text-[48px] lg:leading-[54px]"
          >
            {t.lab}
          </h2>
          <p className="text-text-muted">{t.strands}</p>
        </div>
        <ul className="grid gap-4 lg:grid-cols-2">
          {LEARNING_ENABLED && (
            <li className="lg:col-span-2">
              <TextbookCard />
            </li>
          )}
          <li>
            <StudentResourceCard />
          </li>
          <li>
            <AiLearningCard />
          </li>
        </ul>
      </section>
    </PageLayout>
  );
}
