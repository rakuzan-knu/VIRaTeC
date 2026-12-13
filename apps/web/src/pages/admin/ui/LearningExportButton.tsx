import type { AdminLearningFilters } from '@viratec/contracts';
import { useAccountLabels } from '@/entities/session';
import { Button } from '@/shared/ui/Button';
import { useLearningReportMessages } from '../model/learningMessages';
import { useGroupExport } from '../model/learningQueries';

export function LearningExportButton({ filters }: { filters: AdminLearningFilters }) {
  const t = useLearningReportMessages();
  const labels = useAccountLabels();
  const exportGroup = useGroupExport(filters, (row) => [
    labels.faculty[row.faculty],
    row.studyLevel ? labels.studyLevel[row.studyLevel] : '',
    row.studyYear ?? '',
  ]);

  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        label={t.exportGroup}
        variant="secondary"
        size="md"
        loading={exportGroup.isPending}
        onClick={() => exportGroup.mutate()}
      />
      {exportGroup.isError && (
        <p role="alert" className="text-sm text-state-error">
          {t.exportFailed}
        </p>
      )}
    </div>
  );
}
