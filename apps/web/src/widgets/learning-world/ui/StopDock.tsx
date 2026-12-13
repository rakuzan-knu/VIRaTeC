import type { CSSProperties } from 'react';
import type { LearningStop } from '@/entities/learning';
import { Button } from '@/shared/ui/Button';
import { useWorldMessages } from '../model/messages';

interface StopDockProps {
  stop: LearningStop;
  index: number;
  total: number;
  stars: number;
  action: string;
  onPlay: () => void;
}

export function StopDock({ stop, index, total, stars, action, onPlay }: StopDockProps) {
  const t = useWorldMessages();
  return (
    <section
      aria-live="polite"
      style={{ '--stop': `#${stop.color.toString(16).padStart(6, '0')}` } as CSSProperties}
      className="absolute inset-x-4 bottom-4 z-10 mx-auto flex max-w-[720px] flex-col gap-4 rounded-card border border-t-3 border-border-default border-t-(--stop) bg-bg-surface/90 p-5 backdrop-blur-lg motion-safe:animate-learn-rise sm:flex-row sm:items-center sm:gap-6"
    >
      <div className="min-w-0 flex-1">
        <p className="text-caption font-semibold text-(--stop)">
          {t.stopOf(index + 1, total, stop.step)}
        </p>
        <h2 lang="en" className="font-display text-2xl font-medium">
          {stop.title}
        </h2>
        <p lang="en" className="text-label text-text-muted">
          {stop.blurb}
        </p>
        <p className="mt-1 text-label text-text-subtle">
          {t.meta(stop.questions, stop.minutes)} ·{' '}
          <span role="img" aria-label={t.stars(stars)} className="text-chart-amber">
            {'★'.repeat(stars)}
            {'☆'.repeat(3 - stars)}
          </span>
        </p>
      </div>
      <Button label={action} size="md" onClick={onPlay} />
    </section>
  );
}
