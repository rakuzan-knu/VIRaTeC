import { ArrowRight } from 'lucide-react';
import { Link } from '@/shared/ui/localized-link';
import type { UnitProgress } from '@/entities/learning';
import { buildLearningUnitPath } from '@/shared/config/routes';
import { linkButtonClassName } from '@/shared/ui/link-button';
import { useLearningPageMessages } from '../model/messages';
import { StopTrack } from './StopTrack';
import { UnitArt } from './UnitArt';

export function ContinueCard({ target }: { target: UnitProgress }) {
  const t = useLearningPageMessages();
  const { unit, checkpoint, status, next, total, index } = target;
  const stop = unit.stops[next];
  const done = status === 'done';
  const begun = status !== 'fresh';
  const action = checkpoint ? t.resume : done ? t.review : begun ? t.continue : t.start;
  const where = checkpoint
    ? t.questionOf(Math.min(checkpoint.data.position + 1, checkpoint.data.of), checkpoint.data.of)
    : t.timeLeft(t.time(target.minutesLeft || 2));

  return (
    <article className="grid gap-6 rounded-card border border-border-default bg-bg-card p-6 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,280px)] md:p-8">
      <div className="flex min-w-0 flex-col gap-3">
        <p className="text-label font-semibold text-brand-cyan">
          {begun ? t.resumeKicker : t.startKicker} · {t.unitLabel(index, unit.realm)}
        </p>
        <h2 lang="en" className="font-display text-3xl font-medium text-balance text-text-primary">
          {unit.title}
        </h2>
        <p className="text-control-md text-text-muted">
          {begun && stop ? (
            t.stopOf(next + 1, total, stop.title)
          ) : (
            <span lang="en">{unit.pitch}</span>
          )}
        </p>
        <StopTrack stars={target.stars} next={next} />
        <p className="text-label text-text-subtle">{where}</p>
        <Link
          to={buildLearningUnitPath(index, done || !begun ? undefined : { stop: next })}
          className={linkButtonClassName({ size: 'md', className: 'mt-2 self-start' })}
        >
          {action}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <UnitArt unit={index} className="hidden w-full self-center @2xl:block" />
    </article>
  );
}
