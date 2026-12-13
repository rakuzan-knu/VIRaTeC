import { useQuery } from '@tanstack/react-query';
import type { AdminLearningReport } from '@viratec/contracts';
import { useLocale } from '@/shared/i18n';
import { buildReportTables } from '../lib/learningReport';
import { useLearningReportMessages } from './learningMessages';
import { adminKeys } from './queries';

export function useReportTables(report: AdminLearningReport | undefined) {
  const t = useLearningReportMessages();
  const locale = useLocale();
  return useQuery({
    queryKey: [...adminKeys.learner(report?.user.id ?? ''), 'tables', locale],
    queryFn: () => buildReportTables(report as AdminLearningReport, t),
    enabled: Boolean(report),
  });
}
