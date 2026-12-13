import { Navigate, useParams } from 'react-router-dom';
import { LEARNING_UNITS } from '@/entities/learning';
import { ROUTES } from '@/shared/config/routes';
import { useSeo } from '@/shared/lib';
import { UnitWorld } from '@/widgets/learning-world';

export function LearningUnitPage() {
  const { unit: param = '' } = useParams();
  const index = /^\d$/.test(param) ? Number(param) : -1;
  const unit = LEARNING_UNITS[index];
  useSeo(unit ? `${unit.title} · Digital Learning Lab` : 'Digital Learning Lab', {
    description: unit?.blurb,
    noindex: true,
  });
  return unit ? <UnitWorld unit={index} /> : <Navigate to={ROUTES.LEARNING} replace />;
}
