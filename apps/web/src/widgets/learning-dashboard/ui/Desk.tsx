import { useState } from 'react';
import { Link } from '@/shared/ui/localized-link';
import type { LearningMistake } from '@viratec/contracts';
import { useLearningTexts, type UnitProgress } from '@/entities/learning';
import { useUserId } from '@/entities/session';
import { TextsDialog } from '@/features/edit-learning-texts';
import { buildLearningUnitPath } from '@/shared/config/routes';
import { useLearningPageMessages } from '../model/messages';

interface DeskProps {
  units: UnitProgress[];
  mistakes: LearningMistake[];
  current: number;
}

const CHIP =
  'inline-flex min-h-10 cursor-pointer items-center rounded-full border border-border-default bg-bg-card px-4 text-label text-text-primary hover:border-border-strong focus-visible:outline-2 focus-visible:outline-border-focus';

export function Desk({ units, mistakes, current }: DeskProps) {
  const t = useLearningPageMessages();
  const userId = useUserId();
  const texts = useLearningTexts(userId);
  const [open, setOpen] = useState(false);
  const count = texts.data?.length ?? 0;
  const perUnit = units
    .map(({ index }) => ({ index, count: mistakes.filter((m) => m.unit === index).length }))
    .filter((item) => item.count > 0);
  const weak = units
    .flatMap((u) =>
      u.stars.map((stars, stop) => ({
        unit: u.index,
        stop,
        stars,
        title: u.unit.stops[stop]?.title ?? '',
      })),
    )
    .filter((item) => item.stars > 0 && item.stars < 3)
    .sort((a, b) => a.stars - b.stars)
    .slice(0, 3);

  return (
    <div className="grid gap-6 @3xl:grid-cols-2">
      <section aria-labelledby="learning-desk" className="flex flex-col gap-3">
        <h2 id="learning-desk" className="font-display text-xl font-medium">
          {t.desk}
        </h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={CHIP} onClick={() => setOpen(true)}>
            {count ? t.textsCount(count) : t.myTexts}
          </button>
          {perUnit.map((item) => (
            <Link
              key={item.index}
              to={buildLearningUnitPath(item.index, { review: true })}
              className={CHIP}
            >
              {t.practise(item.count, item.index)}
            </Link>
          ))}
        </div>
      </section>
      {weak.length ? (
        <section aria-labelledby="learning-polish" className="flex flex-col gap-3">
          <h2 id="learning-polish" className="font-display text-xl font-medium">
            {t.winBack}
          </h2>
          <div className="flex flex-wrap gap-2">
            {weak.map((item) => (
              <Link
                key={`${item.unit}-${item.stop}`}
                to={buildLearningUnitPath(item.unit, { stop: item.stop })}
                className={CHIP}
              >
                {t.polish(item.unit, item.title, item.stars)}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
      {open ? <TextsDialog current={current} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}
