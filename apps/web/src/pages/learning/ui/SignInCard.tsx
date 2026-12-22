import { Link } from '@/shared/ui/localized-link';
import { ROUTES } from '@/shared/config/routes';
import { linkButtonClassName } from '@/shared/ui/link-button';
import { useLearningPageMessages } from '@/widgets/learning-dashboard';

export function SignInCard() {
  const t = useLearningPageMessages();
  return (
    <section className="flex flex-col items-start gap-3 rounded-card border border-border-default bg-bg-card p-6 md:p-8">
      <h2 className="font-display text-3xl font-medium">{t.signInTitle}</h2>
      <p className="max-w-xl text-control-md text-text-muted">{t.signInText}</p>
      <div className="mt-2 flex flex-wrap items-center gap-4">
        <Link
          to={ROUTES.LOGIN}
          state={{ from: ROUTES.LEARNING }}
          className={linkButtonClassName({ size: 'md' })}
        >
          {t.signIn}
        </Link>
        <Link
          to={ROUTES.REGISTER}
          state={{ from: ROUTES.LEARNING }}
          className="min-h-6 text-label font-semibold text-brand-cyan underline underline-offset-4"
        >
          {t.register}
        </Link>
      </div>
    </section>
  );
}
