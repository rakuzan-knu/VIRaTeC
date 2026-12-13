import { useState } from 'react';
import type { UnitProgress, UnitStatus } from '@/entities/learning';
import { cn } from '@/shared/lib';
import { useLearningPageMessages } from '@/widgets/learning-dashboard';
import { UnitCard } from './UnitCard';

type Filter = 'all' | UnitStatus;

const FILTERS: Filter[] = ['all', 'progress', 'fresh', 'done'];

interface UnitGridProps {
  units: UnitProgress[];
  current: number | null;
}

export function UnitGrid({ units, current }: UnitGridProps) {
  const t = useLearningPageMessages();
  const [filter, setFilter] = useState<Filter>('all');
  const shown = units.filter((unit) => filter === 'all' || unit.status === filter);

  return (
    <section aria-labelledby="learning-units" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="learning-units" className="font-display text-2xl font-medium">
          {t.allUnits}
        </h2>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
              className={cn(
                'min-h-9 cursor-pointer rounded-full border border-border-default px-4 text-label text-text-muted focus-visible:outline-2 focus-visible:outline-border-focus',
                filter === name && 'border-brand-cyan bg-bg-tag-cyan text-text-primary',
              )}
            >
              {t.filters[name]} ·{' '}
              {name === 'all' ? units.length : units.filter((u) => u.status === name).length}
            </button>
          ))}
        </div>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((progress) => (
          <li key={progress.index}>
            <UnitCard progress={progress} current={progress.index === current} />
          </li>
        ))}
      </ul>
      {!shown.length ? <p className="text-text-subtle">{t.empty}</p> : null}
    </section>
  );
}
