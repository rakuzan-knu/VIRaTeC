import { useState } from 'react';
import type { AdminLearningRow } from '@viratec/contracts';
import { INTL_LOCALE, useLocale } from '@/shared/i18n';
import { cn } from '@/shared/lib';
import { useLearningReportMessages } from '../model/learningMessages';
import { useLearners } from '../model/learningQueries';
import { useLearningFilters } from '../model/useLearningFilters';
import { useAdminMessages } from '../model/messages';
import { ADMIN_CARD_CLASS, AdminSectionHeader } from './AdminLayout';
import { LearnerReportDialog } from './LearnerReportDialog';
import { LearningCertificates } from './LearningCertificates';
import { LearningExportButton } from './LearningExportButton';
import { LearningFilters } from './LearningFilters';
import { LearningMistakes } from './LearningMistakes';

const PAGER_CLASS =
  'rounded-full border border-white/16 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-viratec-lime disabled:opacity-50';

export function AdminLearningPage() {
  const admin = useAdminMessages();
  const t = useLearningReportMessages();
  const locale = useLocale();
  const { page, setPage, filters, search, change } = useLearningFilters();
  const [open, setOpen] = useState<AdminLearningRow | null>(null);
  const { data, isPending, isError } = useLearners(page, filters);
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const columns = [t.learner, t.stops, t.stars, t.xp, t.mistakes, t.texts, t.lastActive];
  const formatDay = (iso: string) =>
    new Intl.DateTimeFormat(INTL_LOCALE[locale], { dateStyle: 'short' }).format(new Date(iso));

  return (
    <>
      <AdminSectionHeader
        title={t.title}
        subtitle={t.subtitle}
        aside={
          <label className="flex flex-col gap-1.5 text-sm text-viratec-muted">
            {t.search}
            <input
              type="search"
              value={search}
              onChange={(event) => change({ search: event.target.value })}
              className="rounded-full border border-white/14 bg-viratec-deep px-4 py-2.5 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-viratec-lime"
            />
          </label>
        }
      />

      <LearningFilters filters={filters} onChange={change} />
      <LearningExportButton filters={filters} />

      <div className={cn(ADMIN_CARD_CLASS, 'overflow-x-auto p-0 lg:p-0')}>
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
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
            {isError || data?.items.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-5 py-10 text-center text-viratec-muted">
                  {isError ? t.failed : t.empty}
                </td>
              </tr>
            ) : null}
            {data?.items.map((row) => (
              <tr key={row.userId} className="border-b border-white/6 align-top last:border-0">
                <td className="px-5 py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpen(row)}
                    aria-label={`${t.open}: ${row.name}`}
                    className="min-h-6 cursor-pointer text-left text-viratec-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-viratec-lime"
                  >
                    {row.name}
                  </button>
                  <p className="text-xs text-viratec-subtle">{row.email}</p>
                </td>
                <td className="px-5 py-3.5 text-white">{row.stopsDone}</td>
                <td className="px-5 py-3.5 text-white">{row.stars}</td>
                <td className="px-5 py-3.5 text-white">{row.xp}</td>
                <td className="px-5 py-3.5 text-white">{row.openMistakes}</td>
                <td className="px-5 py-3.5 text-white">{row.texts}</td>
                <td className="px-5 py-3.5 whitespace-nowrap text-viratec-muted">
                  <time dateTime={row.lastActiveAt}>{formatDay(row.lastActiveAt)}</time>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <nav className="flex items-center justify-between gap-4 text-sm text-viratec-muted">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((value) => value - 1)}
            className={PAGER_CLASS}
          >
            {admin.users.previous}
          </button>
          <span>{admin.users.page(page, pages)}</span>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setPage((value) => value + 1)}
            className={PAGER_CLASS}
          >
            {admin.users.next}
          </button>
        </nav>
      )}

      <LearningMistakes filters={filters} />
      <LearningCertificates />

      {open ? (
        <LearnerReportDialog userId={open.userId} name={open.name} onClose={() => setOpen(null)} />
      ) : null}
    </>
  );
}
