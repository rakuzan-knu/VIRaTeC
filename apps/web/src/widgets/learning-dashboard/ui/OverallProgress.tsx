import { LEVELS, levelOf, type UnitProgress } from '@/entities/learning';
import { useLearningPageMessages } from '../model/messages';

interface OverallProgressProps {
  units: UnitProgress[];
  streak: number;
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export function OverallProgress({ units, streak }: OverallProgressProps) {
  const t = useLearningPageMessages();
  const passed = sum(units.map((u) => u.passed));
  const total = sum(units.map((u) => u.total));
  const stars = sum(units.map((u) => sum(u.stars)));
  const xp = sum(units.map((u) => u.xp));
  const completed = units.filter((u) => u.status === 'done').length;
  const level = levelOf(xp);
  const share = passed / total;
  const tiles = [
    { value: `${completed}/${units.length}`, label: t.units },
    { value: `${passed}/${total}`, label: t.stops },
    { value: `${stars}/${total * 3}`, label: t.stars },
    { value: `${streak}`, label: t.streak(streak) },
  ];

  return (
    <section
      aria-labelledby="learning-progress"
      className="grid items-center gap-6 rounded-card border border-border-default bg-bg-card p-6 @2xl:grid-cols-[auto_minmax(0,1fr)] @5xl:grid-cols-[auto_minmax(0,1fr)_auto]"
    >
      <div className="relative size-28">
        <svg
          viewBox="0 0 100 100"
          role="img"
          aria-label={t.overall(Math.round(share * 100))}
          className="size-full -rotate-90"
        >
          <circle cx="50" cy="50" r="43" fill="none" strokeWidth="9" className="stroke-white/10" />
          {share ? (
            <circle
              cx="50"
              cy="50"
              r="43"
              fill="none"
              strokeWidth="9"
              strokeLinecap="round"
              pathLength="1"
              strokeDasharray={`${share} 1`}
              className="stroke-brand-lime"
            />
          ) : null}
        </svg>
        <b
          aria-hidden="true"
          className="absolute inset-0 grid place-items-center font-display text-2xl font-medium"
        >
          {Math.round(share * 100)}%
        </b>
      </div>
      <div className="min-w-0">
        <h2 id="learning-progress" className="text-label text-text-subtle">
          {t.progressTitle}
        </h2>
        <p className="font-display text-2xl font-medium text-text-primary">
          {t.level(t.levels[level.index] ?? '', xp)}
        </p>
        <div aria-hidden="true" className="my-2 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-brand-cyan"
            style={{ width: `${level.share * 100}%` }}
          />
        </div>
        <p className="text-label text-text-muted">
          {level.above === null
            ? t.topLevel
            : t.toNext(
                (LEVELS[level.index + 1] ?? xp) - xp,
                t.levels[level.index + 1] ?? '',
                t.time(sum(units.map((u) => u.minutesLeft))),
              )}
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-3 @md:grid-cols-4 @2xl:col-span-2 @5xl:col-span-1 @5xl:grid-cols-2">
        {tiles.map((tile) => (
          <div
            key={tile.label}
            className="flex min-w-0 flex-col-reverse rounded-control bg-white/5 px-3 py-2 text-center"
          >
            <dt className="text-caption text-text-subtle">{tile.label}</dt>
            <dd className="font-display text-lg font-medium">{tile.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
