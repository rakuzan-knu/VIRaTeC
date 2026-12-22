import { Link } from '@/shared/ui/localized-link';
import { LEARNING_UNITS } from '@/entities/learning';
import { buildLearningUnitPath, ROUTES } from '@/shared/config/routes';
import { useLocalized } from '@/shared/i18n';
import { trackSpotlight } from '@/shared/lib';
import { Eyebrow } from '@/shared/ui/eyebrow';
import { LinkButton } from '@/shared/ui/link-button';
import { UnitArt } from '@/widgets/learning-dashboard';
import { HOME_LEARNING_MESSAGES } from '../model/messages';
import {
  CARD_CLASS,
  CARD_LINK_CLASS,
  SECTION_CONTAINER_CLASS,
  SECTION_TITLE_CLASS,
} from './styles';

const STOPS = LEARNING_UNITS.reduce((total, unit) => total + unit.stops.length, 0);

export function LearningSection() {
  const t = useLocalized(HOME_LEARNING_MESSAGES);

  return (
    <section aria-labelledby="home-learning-title" className="section-bridge bg-viratec-bg">
      <div className={SECTION_CONTAINER_CLASS}>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="flex min-w-0 flex-col items-start gap-5 lg:gap-6">
            <Eyebrow>{t.eyebrow}</Eyebrow>
            <h2
              id="home-learning-title"
              className={`${SECTION_TITLE_CLASS} text-balance lg:!text-[52px] lg:!leading-[58px]`}
            >
              {t.title}
            </h2>
            <p className="max-w-[48ch] text-base leading-[26px] text-viratec-soft lg:text-lg lg:leading-8">
              {t.description}
            </p>
            <p className="text-label text-text-subtle">{t.facts(LEARNING_UNITS.length, STOPS)}</p>
            <LinkButton to={ROUTES.LEARNING} className="mt-2 w-full sm:w-auto">
              {t.action}
            </LinkButton>
          </div>
          <ul aria-label={t.units} className="grid grid-cols-3 gap-2 sm:gap-3">
            {LEARNING_UNITS.map((unit, index) => (
              <li key={unit.title}>
                <Link
                  to={buildLearningUnitPath(index)}
                  onPointerMove={trackSpotlight}
                  className={`${CARD_CLASS} ${CARD_LINK_CLASS} h-full items-center gap-2 !p-3 text-center lg:!p-4`}
                >
                  <UnitArt unit={index} className="w-full max-w-32" />
                  <span className="text-caption text-text-subtle">{t.unit(index)}</span>
                  <span
                    lang="en"
                    className="text-caption font-medium text-balance text-text-primary sm:text-label"
                  >
                    {unit.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
