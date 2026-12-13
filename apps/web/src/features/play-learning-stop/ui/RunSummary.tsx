import { cn } from '@/shared/lib';
import { usePlayMessages } from '../model/messages';

interface RunSummaryProps {
  title: string;
  stars: number;
  xp: number;
  accuracy: number;
  streak: number;
  seconds: number;
}

export function RunSummary({ title, stars, xp, accuracy, streak, seconds }: RunSummaryProps) {
  const t = usePlayMessages();
  const stats = [
    { value: `${xp}`, label: t.xpEarned },
    { value: `${accuracy}%`, label: t.accuracy },
    { value: `${streak}`, label: t.bestStreak },
  ];
  return (
    <div className="flex flex-col items-center gap-6 py-8 text-center">
      <h2 className="font-display text-3xl font-medium text-balance text-text-primary">
        {t.cleared(title)}
      </h2>
      <p role="img" aria-label={t.stars(stars)} className="flex gap-3 text-6xl">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            aria-hidden="true"
            className={cn(
              'motion-safe:animate-learn-pop',
              i < stars ? 'text-chart-amber' : 'text-white/15',
            )}
            style={{ animationDelay: `${0.2 + i * 0.25}s` }}
          >
            ★
          </span>
        ))}
      </p>
      <dl className="grid w-full grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col-reverse rounded-card border border-border-default bg-bg-card p-4"
          >
            <dt className="text-caption text-text-subtle">{stat.label}</dt>
            <dd className="font-display text-2xl font-medium text-brand-lime-text">{stat.value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-label text-text-muted">
        {t.finishedIn(Math.floor(seconds / 60), seconds % 60)}
      </p>
    </div>
  );
}
