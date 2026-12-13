import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCertificate } from '@/entities/learning';
import { ApiError } from '@/shared/api/apiClient';
import { ROUTES } from '@/shared/config/routes';
import { useSeo } from '@/shared/lib';
import { Button } from '@/shared/ui/Button';
import { useCertificateMessages } from '../model/messages';
import { CertificateSheet } from './CertificateSheet';

export function CertificatePage() {
  const t = useCertificateMessages();
  const { code = '' } = useParams();
  const { data, error, isPending } = useCertificate(code);
  const [copied, setCopied] = useState(false);
  useSeo(t.documentTitle);

  const problem =
    error instanceof ApiError && error.status === 404
      ? t.missing
      : error
        ? t.failed
        : data?.revokedAt
          ? t.revoked
          : null;

  const copy = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col items-center justify-center gap-6 px-4 py-10 print:py-0">
      {isPending ? (
        <p role="status" className="text-text-muted">
          {t.loading}
        </p>
      ) : problem || !data ? (
        <h1 role="alert" className="text-center font-display text-2xl font-medium text-white">
          {problem}
        </h1>
      ) : (
        <>
          <CertificateSheet certificate={data} />
          <div className="flex flex-wrap justify-center gap-3 print:hidden">
            <Button label={t.print} onClick={() => window.print()} />
            <Button
              label={copied ? t.copied : t.copy}
              variant="secondary"
              onClick={() => void copy()}
            />
          </div>
        </>
      )}
      <Link
        to={ROUTES.HOME}
        className="min-h-6 text-sm text-brand-cyan underline underline-offset-4 print:hidden"
      >
        {t.home}
      </Link>
    </main>
  );
}
