import { Link } from '@/shared/ui/localized-link';
import type { UnitProgress } from '@/entities/learning';
import { buildLearningUnitPath } from '@/shared/config/routes';
import { cn } from '@/shared/lib';
import { StopTrack, UnitArt, useLearningPageMessages } from '@/widgets/learning-dashboard';

interface UnitCardProps {
  progress: UnitProgress;
  current: boolean;
}

export function UnitCard({ progress, current }: UnitCardProps) {
  const t = useLearningPageMessages();
  const { unit, index, status, next, total, passed, checkpoint } = progress;
  const stars = progress.stars.reduce((sum, value) => sum + value, 0);
  const done = status === 'done';
  const action = checkpoint
    ? t.actionResume
    : done
      ? t.actionReview
      : passed
        ? t.actionContinue
        : t.actionStart;

  return (
    <Link
      to={buildLearningUnitPath(index, status === 'progress' ? { stop: next } : undefined)}
      className={cn(
        'flex h-full flex-col gap-3 rounded-card border border-border-default bg-bg-card p-5 transition-colors hover:border-border-strong hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
        current && 'border-brand-cyan',
      )}
    >
      <UnitArt unit={index} className="h-24 w-full" />
      <span className="text-caption text-text-subtle">{t.unitLabel(index, unit.realm)}</span>
      <span lang="en" className="font-display text-card-title font-medium text-text-primary">
        {unit.title}
      </span>
      <span lang="en" className="text-label text-text-muted">
        {unit.blurb}
      </span>
      <span className="mt-auto flex flex-col gap-2">
        <StopTrack stars={progress.stars} next={done ? -1 : next} />
        <span className="text-label text-text-primary">{t.stopCount(passed, total, stars)}</span>
        <span className="text-label text-text-subtle">
          {done
            ? t.allCleared
            : t.nextStop(unit.stops[next]?.title ?? '', t.time(progress.minutesLeft || 2))}
        </span>
        <span className="text-label font-semibold text-brand-cyan">{action} →</span>
      </span>
    </Link>
  );
}
