import { BadgeCheck } from 'lucide-react';
import type { LearningCertificate } from '@viratec/contracts';
import { INTL_LOCALE, useLocale } from '@/shared/i18n';
import { useCertificateMessages } from '../model/messages';

export function CertificateSheet({ certificate }: { certificate: LearningCertificate }) {
  const t = useCertificateMessages();
  const locale = useLocale();
  const issued = new Intl.DateTimeFormat(INTL_LOCALE[locale], { dateStyle: 'long' }).format(
    new Date(certificate.issuedAt),
  );

  return (
    <article className="w-full rounded-[28px] border border-white/10 bg-viratec-deep p-3 [print-color-adjust:exact] sm:p-4">
      <div className="flex flex-col items-center gap-8 rounded-[20px] border border-brand-lime/40 px-6 py-12 text-center sm:px-14 sm:py-16">
        <p className="font-display text-2xl font-medium tracking-[-0.02em] text-white">VIRaTeC</p>
        <p className="text-sm font-medium text-brand-lime-text">{t.eyebrow}</p>
        <div className="flex flex-col gap-3">
          <p className="text-text-muted">{t.awarded}</p>
          <h1 className="font-display text-4xl font-medium tracking-[-0.03em] text-balance break-words text-white sm:text-5xl">
            {certificate.name}
          </h1>
          <p className="mx-auto max-w-md text-balance text-text-muted">{t.course}</p>
        </div>
        <p className="flex items-center gap-2 rounded-full border border-brand-lime/40 bg-bg-tag-lime px-4 py-2 text-sm font-medium text-text-primary">
          <BadgeCheck aria-hidden="true" className="size-4 text-brand-lime-text" />
          {t.valid}
        </p>
        <dl className="grid w-full gap-4 border-t border-white/10 pt-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-text-subtle">{t.issued}</dt>
            <dd className="text-white">
              <time dateTime={certificate.issuedAt}>{issued}</time>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-text-subtle">{t.code}</dt>
            <dd className="font-mono text-sm break-all text-white">{certificate.code}</dd>
          </div>
        </dl>
        <p className="text-xs text-text-subtle">{t.issuer}</p>
      </div>
    </article>
  );
}
