import { useEffect, useRef, useState } from 'react';
import {
  Outlet,
  ScrollRestoration,
  useLocation,
  useRouteError,
  type Location,
} from 'react-router-dom';
import { rememberAuthReturnPath, useSessionStore } from '@/entities/session';
import { defineMessages, useLocalized } from '@/shared/i18n';
import { isStaleChunkError, reloadForStaleChunk } from '@/shared/lib';
import { linkButtonClassName } from '@/shared/ui/link-button';
import { ScrollToTopButton } from '@/shared/ui/scroll-to-top';
import { KeyboardShortcuts } from '@/widgets/keyboard-shortcuts';
import { SiteEditorMount } from '@/widgets/site-editor';
import { TermsGate } from './TermsGate';

const ROUTE_ERROR_MESSAGES = defineMessages({
  en: {
    title: 'Something went wrong',
    description: 'The page failed to load. A new version of the site may have been released.',
    action: 'Reload page',
  },
  uk: {
    title: 'Щось пішло не так',
    description: 'Не вдалося завантажити сторінку. Можливо, вийшла нова версія сайту.',
    action: 'Оновити сторінку',
  },
  de: {
    title: 'Etwas ist schiefgelaufen',
    description:
      'Die Seite konnte nicht geladen werden. Möglicherweise wurde eine neue Version der Website veröffentlicht.',
    action: 'Seite neu laden',
  },
  fr: {
    title: 'Une erreur s’est produite',
    description:
      'La page n’a pas pu se charger. Une nouvelle version du site a peut-être été publiée.',
    action: 'Recharger la page',
  },
  ar: {
    title: 'حدث خطأ ما',
    description: 'تعذّر تحميل الصفحة. ربما تم إصدار نسخة جديدة من الموقع.',
    action: 'إعادة تحميل الصفحة',
  },
});

const getScrollKey = ({ key, pathname, search }: Location) =>
  key === 'default' ? `${pathname}${search}` : key;

export function RootLayout() {
  const { pathname, search, hash } = useLocation();
  const acknowledgeSignOut = useSessionStore((state) => state.acknowledgeSignOut);
  const isInitialRoute = useRef(true);
  const [routeAnnouncement, setRouteAnnouncement] = useState('');

  useEffect(() => {
    acknowledgeSignOut();
  }, [pathname, acknowledgeSignOut]);

  useEffect(() => {
    rememberAuthReturnPath(pathname, search, hash);
  }, [pathname, search, hash]);

  useEffect(() => {
    if (isInitialRoute.current) {
      isInitialRoute.current = false;
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      if (document.title) setRouteAnnouncement(document.title);
      if (hash) return;
      const main = document.querySelector<HTMLElement>('main');
      if (main) {
        if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
        main.focus({ preventScroll: true });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return (
    <>
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {routeAnnouncement}
      </div>
      <Outlet />
      <ScrollToTopButton />
      <ScrollRestoration getKey={getScrollKey} />
      <KeyboardShortcuts />
      <SiteEditorMount />
      <TermsGate />
    </>
  );
}

export function RouteFallback() {
  return <div className="min-h-screen bg-viratec-bg" />;
}

export function RouteError() {
  const error = useRouteError();
  const t = useLocalized(ROUTE_ERROR_MESSAGES);

  if (isStaleChunkError(error) && reloadForStaleChunk()) {
    return <RouteFallback />;
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-viratec-bg px-4 text-center text-white">
      <h1 className="text-3xl font-medium tracking-[-0.02em]">{t.title}</h1>
      <p className="max-w-md text-base text-viratec-light/72">{t.description}</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className={linkButtonClassName({ size: 'md' })}
      >
        {t.action}
      </button>
    </main>
  );
}
