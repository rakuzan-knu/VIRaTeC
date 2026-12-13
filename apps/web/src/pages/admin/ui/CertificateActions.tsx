import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { AdminCertificateRow } from '@viratec/contracts';
import { buildCertificatePath } from '@/shared/config/routes';
import { useAdminCertificateMessages } from '../model/certificateMessages';
import { useCertificateMutations } from '../model/certificateQueries';

const ACTION_CLASS =
  'min-h-6 cursor-pointer rounded-full border border-white/16 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-viratec-lime disabled:opacity-50';

export function CertificateActions({ row }: { row: AdminCertificateRow }) {
  const t = useAdminCertificateMessages();
  const { issue, revoke } = useCertificateMutations();
  const [confirming, setConfirming] = useState(false);
  const active = row.certificate && !row.certificate.revokedAt ? row.certificate : null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {active ? (
        <>
          <Link to={buildCertificatePath(active.code)} className={ACTION_CLASS}>
            {t.open}
          </Link>
          <button
            type="button"
            disabled={revoke.isPending}
            onClick={() => (confirming ? revoke.mutate(active.code) : setConfirming(true))}
            onBlur={() => setConfirming(false)}
            className={ACTION_CLASS}
          >
            {confirming ? t.confirm : t.revoke}
          </button>
        </>
      ) : row.eligible ? (
        <button
          type="button"
          disabled={issue.isPending}
          onClick={() => issue.mutate(row.userId)}
          aria-label={`${t.issue}: ${row.name}`}
          className={ACTION_CLASS}
        >
          {t.issue}
        </button>
      ) : null}
      {issue.isError || revoke.isError ? (
        <p role="alert" className="text-xs text-state-error">
          {t.actionFailed}
        </p>
      ) : null}
    </div>
  );
}
