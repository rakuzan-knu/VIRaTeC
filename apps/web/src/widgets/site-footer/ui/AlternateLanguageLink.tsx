import type { MouseEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LANGUAGE_NAMES } from '@/shared/i18n';
import {
  hasEnglishPage,
  isEnglishPath,
  stripEnglishPrefix,
  toEnglishPath,
} from '@/shared/config/routes';
import { useLanguageSwitch } from '../model/useLanguageSwitch';

export function AlternateLanguageLink() {
  const { pathname } = useLocation();
  const { switchLanguage } = useLanguageSwitch();

  if (!hasEnglishPage(pathname)) return null;

  const isEnglish = isEnglishPath(pathname);
  const language = isEnglish ? 'uk' : 'en';

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    switchLanguage(language);
  };

  return (
    <li>
      <Link
        to={isEnglish ? stripEnglishPrefix(pathname) : toEnglishPath(pathname)}
        hrefLang={language}
        lang={language}
        onClick={handleClick}
        className="inline-flex min-h-6 items-center rounded-sm py-1 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-viratec-lime"
      >
        {LANGUAGE_NAMES[language]}
      </Link>
    </li>
  );
}
