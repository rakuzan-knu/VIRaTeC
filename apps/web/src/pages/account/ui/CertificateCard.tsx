import { LEARNING_CERTIFICATE_STARS, LEARNING_STOP_TOTAL } from '@viratec/contracts';
import { Link } from 'react-router-dom';
import { useMyCertificate } from '@/entities/learning';
import { useUserId } from '@/entities/session';
import { buildCertificatePath } from '@/shared/config/routes';
import { linkButtonClassName } from '@/shared/ui/link-button';
import { useAccountCertificateMessages } from '../model/certificateMessages';
import { CARD_CLASS } from './styles';

export function CertificateCard() {
  const t = useAccountCertificateMessages();
  const userId = useUserId();
  const { data } = useMyCertificate(userId);
  if (!data) return null;

  const { certificate, eligible, stopsDone, stars } = data;
  const active = certificate && !certificate.revokedAt ? certificate : null;
  const average = stopsDone ? (stars / stopsDone).toFixed(1) : '0';
  const status = active
    ? t.ready
    : eligible
      ? t.waiting
      : certificate
        ? t.revoked
        : t.rule(LEARNING_STOP_TOTAL, LEARNING_CERTIFICATE_STARS);

  return (
    <section aria-labelledby="account-certificate" className={CARD_CLASS}>
      <h3 id="account-certificate" className="font-display text-xl font-medium">
        {t.title}
      </h3>
      <p className="mt-2 text-text-muted">{status}</p>
      {active ? (
        <Link
          to={buildCertificatePath(active.code)}
          className={linkButtonClassName({ size: 'md', className: 'mt-4' })}
        >
          {t.open}
        </Link>
      ) : (
        <>
          <p className="mt-3 text-sm text-text-subtle">
            {t.progress(stopsDone, LEARNING_STOP_TOTAL, average)}
          </p>
          <progress
            aria-label={t.title}
            max={LEARNING_STOP_TOTAL}
            value={stopsDone}
            className="mt-2 h-2 w-full accent-brand-lime"
          />
        </>
      )}
    </section>
  );
}
