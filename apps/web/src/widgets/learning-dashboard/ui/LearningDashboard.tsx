import { Button } from '@/shared/ui/Button';
import { useLearningPageMessages } from '../model/messages';
import type { useLearningDashboard } from '../model/useLearningDashboard';
import { ContinueCard } from './ContinueCard';
import { Desk } from './Desk';
import { OverallProgress } from './OverallProgress';

export function LearningDashboard({
  dashboard,
}: {
  dashboard: ReturnType<typeof useLearningDashboard>;
}) {
  const t = useLearningPageMessages();
  const { units, target, streak, mistakes, ready, failed, retry } = dashboard;

  if (failed) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3">
        <p>{t.failed}</p>
        <Button label={t.retry} variant="secondary" size="md" onClick={retry} />
      </div>
    );
  }

  if (!ready || !target) {
    return (
      <p role="status" className="skeleton-shimmer rounded-card p-10 text-text-muted">
        {t.loading}
      </p>
    );
  }

  return (
    <div className="@container flex flex-col gap-10">
      <ContinueCard target={target} />
      <OverallProgress units={units} streak={streak} />
      <Desk units={units} mistakes={mistakes} current={target.index} />
    </div>
  );
}
