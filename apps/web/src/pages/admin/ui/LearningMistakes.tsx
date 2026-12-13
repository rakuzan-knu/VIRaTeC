import type { AdminLearningFilters } from '@viratec/contracts';
import { cn } from '@/shared/lib';
import { useLearningReportMessages } from '../model/learningMessages';
import { useLearningMistakes } from '../model/learningQueries';
import { ADMIN_CARD_CLASS } from './AdminLayout';

export function LearningMistakes({ filters }: { filters: AdminLearningFilters }) {
  const t = useLearningReportMessages();
  const { data, isPending, isError } = useLearningMistakes(filters);
  const columns = [t.task, t.unit(0).replace(/ 0$/, ''), t.stuck];

  return (
    <section aria-labelledby="learning-common" className="flex flex-col gap-3">
      <div>
        <h3 id="learning-common" className="font-display text-xl font-medium text-white">
          {t.common}
        </h3>
        <p className="text-sm text-viratec-muted">{t.commonHint}</p>
      </div>
      <div
        role="region"
        aria-labelledby="learning-common"
        tabIndex={0}
        className={cn(ADMIN_CARD_CLASS, 'overflow-x-auto p-0 lg:p-0')}
      >
        <table className="w-full min-w-[520px] border-collapse text-left text-sm">
          <thead className="text-viratec-subtle">
            <tr className="border-b border-white/8">
              {columns.map((column) => (
                <th key={column} scope="col" className="px-5 py-4 font-medium">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody aria-busy={isPending}>
            {isError || data?.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-5 py-8 text-center text-viratec-muted">
                  {isError ? t.failed : t.noCommon}
                </td>
              </tr>
            ) : null}
            {data?.map((row) => (
              <tr key={row.stepId} className="border-b border-white/6 align-top last:border-0">
                <td lang="en" className="px-5 py-3.5 text-white">
                  {row.prompt}
                </td>
                <td className="px-5 py-3.5 text-viratec-muted">
                  {t.unit(row.unit)} · <span lang="en">{row.stop}</span>
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap text-white">
                  {t.share(row.failed, row.learners)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
