import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/shared/config/routes';
import { linkButtonClassName } from '@/shared/ui/link-button';
import {
  LearningDashboard,
  useLearningDashboard,
  useLearningPageMessages,
} from '@/widgets/learning-dashboard';
import { CertificateCard } from './CertificateCard';
import { LearningUnitRows } from './LearningUnitRows';
import { CARD_CLASS } from './styles';

export function LearningSection() {
  const t = useLearningPageMessages();
  const dashboard = useLearningDashboard();

  return (
    <div className="flex flex-col gap-4 text-text-primary">
      <LearningDashboard dashboard={dashboard} />
      <CertificateCard />
      {dashboard.ready && (
        <section aria-labelledby="account-learning-units" className={CARD_CLASS}>
          <h3 id="account-learning-units" className="font-display text-xl font-medium">
            {t.allUnits}
          </h3>
          <LearningUnitRows units={dashboard.units} />
          <Link
            to={ROUTES.LEARNING}
            className={linkButtonClassName({
              size: 'md',
              variant: 'secondary',
              className: 'mt-4 self-start',
            })}
          >
            {t.openLab}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </section>
      )}
    </div>
  );
}
