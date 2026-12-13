import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { UnitProgress } from '@/entities/learning';
import { buildLearningUnitPath } from '@/shared/config/routes';
import { UnitArt, useLearningPageMessages } from '@/widgets/learning-dashboard';

export function LearningUnitRows({ units }: { units: UnitProgress[] }) {
  const t = useLearningPageMessages();

  return (
    <ul className="mt-3 flex flex-col divide-y divide-white/8">
      {units.map(({ index, unit, passed, total, stars }) => (
        <li key={index}>
          <Link
            to={buildLearningUnitPath(index)}
            className="group flex items-center gap-4 rounded-control px-2 py-3 transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus"
          >
            <UnitArt unit={index} className="h-10 w-16 shrink-0" />
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span lang="en" className="text-control-md font-medium">
                {unit.title}
              </span>
              <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <span
                  className="block h-full rounded-full bg-brand-lime"
                  style={{ width: `${(passed / total) * 100}%` }}
                />
              </span>
              <span className="text-label text-text-subtle">
                {t.stopCount(
                  passed,
                  total,
                  stars.reduce((sum, value) => sum + value, 0),
                )}
              </span>
            </span>
            <ChevronRight
              aria-hidden="true"
              className="size-4 shrink-0 text-text-subtle transition-colors group-hover:text-brand-cyan rtl:rotate-180"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
