import { Download } from 'lucide-react';
import { ROUTES } from '@/shared/config/routes';
import { LinkButton, linkButtonClassName } from '@/shared/ui/link-button';
import { TEXTBOOK } from '../config/textbook';
import { useTeachingMessages } from '../model/messages';
import { RESOURCE_CARD_CLASS, RESOURCE_TITLE_CLASS } from './styles';

export function TextbookCard() {
  const t = useTeachingMessages();

  return (
    <article className={RESOURCE_CARD_CLASS}>
      <p className="text-sm font-medium text-brand-lime-text">{t.textbooks}</p>
      <div>
        <h3 lang="en" className={RESOURCE_TITLE_CLASS}>
          {TEXTBOOK.title}
        </h3>
        <p lang="en" className="text-text-muted">
          {TEXTBOOK.subtitle} · {t.edition(TEXTBOOK.edition)}
        </p>
      </div>
      <p className="max-w-[62ch] text-text-muted">{t.textbookText}</p>
      <p className="text-sm text-text-subtle">
        {t.authors}: <span lang="en">{TEXTBOOK.authors}</span>
      </p>
      <div className="mt-auto flex flex-col gap-3 pt-4 sm:flex-row sm:flex-wrap">
        <LinkButton to={ROUTES.LEARNING} className="w-full min-[320px]:whitespace-normal sm:w-auto">
          {t.launch}
        </LinkButton>
        <a
          href={TEXTBOOK.href}
          download
          className={linkButtonClassName({ variant: 'secondary', className: 'w-full sm:w-auto' })}
        >
          <Download aria-hidden="true" className="size-4" />
          {t.download}
        </a>
      </div>
      <p className="text-sm text-text-subtle">
        {t.file(TEXTBOOK.pages, TEXTBOOK.megabytes)}. {t.signIn}
      </p>
    </article>
  );
}
