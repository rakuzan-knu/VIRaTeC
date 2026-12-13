import { cn } from '@/shared/lib';
import { useAdminCertificateMessages } from '../model/certificateMessages';
import { useCertificateRows } from '../model/certificateQueries';
import { ADMIN_CARD_CLASS } from './AdminLayout';
import { CertificateActions } from './CertificateActions';

export function LearningCertificates() {
  const t = useAdminCertificateMessages();
  const { data, isPending, isError } = useCertificateRows();
  const columns = [t.learner, t.stars, t.status, t.action];

  return (
    <section aria-labelledby="learning-certificates" className="flex flex-col gap-3">
      <div>
        <h3 id="learning-certificates" className="font-display text-xl font-medium text-white">
          {t.title}
        </h3>
        <p className="text-sm text-viratec-muted">{t.hint}</p>
      </div>
      <div
        role="region"
        aria-labelledby="learning-certificates"
        tabIndex={0}
        className={cn(ADMIN_CARD_CLASS, 'overflow-x-auto p-0 lg:p-0')}
      >
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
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
                  {isError ? t.failed : t.empty}
                </td>
              </tr>
            ) : null}
            {data?.map((row) => (
              <tr key={row.userId} className="border-b border-white/6 align-top last:border-0">
                <td className="px-5 py-3.5">
                  <p className="text-white">{row.name}</p>
                  <p className="text-xs text-viratec-subtle">{row.email}</p>
                </td>
                <td className="px-5 py-3.5 text-white">
                  {row.stopsDone ? (row.stars / row.stopsDone).toFixed(1) : '0'}
                </td>
                <td className="px-5 py-3.5 text-viratec-muted">
                  {row.certificate
                    ? row.certificate.revokedAt
                      ? t.revoked
                      : t.issued
                    : row.eligible
                      ? t.waiting
                      : t.notEarned}
                </td>
                <td className="px-5 py-3.5">
                  <CertificateActions row={row} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
