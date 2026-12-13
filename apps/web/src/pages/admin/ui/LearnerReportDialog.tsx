import { Dialog } from '@/shared/ui/dialog';
import { linkButtonClassName } from '@/shared/ui/link-button';
import { reportCsvHref, reportHeaders } from '../lib/learningReport';
import { useLearningReportMessages } from '../model/learningMessages';
import { useLearnerReport } from '../model/learningQueries';
import { useReportTables } from '../model/useReportTables';
import { LearningTable } from './LearningTable';

interface LearnerReportDialogProps {
  userId: string;
  name: string;
  onClose: () => void;
}

export function LearnerReportDialog({ userId, name, onClose }: LearnerReportDialogProps) {
  const t = useLearningReportMessages();
  const report = useLearnerReport(userId);
  const tables = useReportTables(report.data);
  const headers = reportHeaders(t);

  return (
    <Dialog
      open
      title={name}
      description={report.data?.user.email}
      closeLabel={t.close}
      onClose={onClose}
      className="max-w-4xl"
    >
      {report.data && tables.data ? (
        <div className="flex max-h-[65vh] flex-col gap-5 overflow-y-auto">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-label text-viratec-muted">{t.days(report.data.days.length)}</p>
            <a
              href={reportCsvHref(report.data, tables.data, t)}
              download={`learning-${report.data.user.email.split('@')[0]}.csv`}
              className={linkButtonClassName({ size: 'md' })}
            >
              {t.download}
            </a>
          </div>
          <LearningTable
            title={t.progress}
            header={headers.stops}
            rows={tables.data.stops}
            empty={t.empty}
          />
          <LearningTable
            title={t.answers}
            header={headers.mistakes}
            rows={tables.data.mistakes}
            empty={t.noMistakes}
          />
          <LearningTable
            title={t.writing}
            header={headers.texts}
            rows={tables.data.texts}
            empty={t.noTexts}
          />
        </div>
      ) : (
        <p role="status" className="text-label text-viratec-muted">
          {report.isError || tables.isError ? t.failed : t.loading}
        </p>
      )}
    </Dialog>
  );
}
