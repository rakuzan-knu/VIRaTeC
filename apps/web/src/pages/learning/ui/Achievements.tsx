import type { UnitProgress } from '@/entities/learning';
import { cn } from '@/shared/lib';
import { useLearningPageMessages } from '@/widgets/learning-dashboard';

interface AchievementsProps {
  units: UnitProgress[];
  streak: number;
}

export function Achievements({ units, streak }: AchievementsProps) {
  const t = useLearningPageMessages();
  const passed = units.reduce((sum, u) => sum + u.passed, 0);
  const total = units.reduce((sum, u) => sum + u.total, 0);
  const completed = units.filter((u) => u.status === 'done').length;
  const won = [
    passed > 0,
    units.some((u) => u.stars.includes(3)),
    completed > 0,
    streak >= 3,
    passed * 2 >= total,
    completed === units.length,
  ];

  return (
    <section aria-labelledby="learning-badges" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="learning-badges" className="font-display text-2xl font-medium">
          {t.achievements}
        </h2>
        <p className="text-label text-text-subtle">
          {t.earnedCount(won.filter(Boolean).length, won.length)}
        </p>
      </div>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {t.badges.map(([name, how], i) => (
          <li
            key={name}
            className={cn(
              'rounded-card border border-border-default p-4',
              won[i] ? 'border-brand-lime bg-bg-tag-lime' : 'text-text-subtle',
            )}
          >
            <b className="block text-control-md">{name}</b>
            <span className="text-caption">{won[i] ? t.earned : how}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
