import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from '@/shared/ui/localized-link';
import { ROUTES } from '@/shared/config/routes';
import { TEAM_LINKS } from '../config/team';
import { useTeachingMessages } from '../model/messages';
import { RESOURCE_CARD_CLASS, RESOURCE_TITLE_CLASS } from './styles';

export function StudentResourceCard() {
  const t = useTeachingMessages();

  return (
    <article className={RESOURCE_CARD_CLASS}>
      <p className="text-sm font-medium text-brand-cyan">{t.students}</p>
      <h3 className={RESOURCE_TITLE_CLASS}>{t.studentTitle}</h3>
      <p className="text-text-muted">{t.studentText}</p>
      <ul aria-label={t.linkedin} className="flex flex-wrap gap-2">
        {TEAM_LINKS.map(({ id, href }) => (
          <li key={id}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t.names[id]} — LinkedIn`}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/16 px-3 py-1.5 text-sm text-white hover:border-white/40 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
            >
              {t.names[id]}
              <ArrowUpRight aria-hidden="true" className="size-4 text-brand-cyan" />
            </a>
          </li>
        ))}
      </ul>
      <Link
        to={ROUTES.PEOPLE}
        className="mt-auto inline-flex min-h-6 items-center gap-2 pt-4 text-brand-cyan underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
      >
        {t.studentLink}
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </article>
  );
}
