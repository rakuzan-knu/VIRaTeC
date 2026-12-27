import { pickLocalized, type Locale, type Localized, type Messages } from '../i18n/model/types';
import { LEARNING_ENABLED } from './features';
import { ROUTES } from './routes';
import { DEFAULT_SEO, PAGE_SEO_ENTRIES } from './seo.generated';

export const SITE_NAME = 'VIRaTeC';
export const DEFAULT_TITLE: Localized<string> = {
  en: 'VIRaTeC — International Research Community at KNU, Kyiv',
  uk: 'VIRaTeC — міжнародна наукова спільнота КНУ імені Шевченка',
};

export const OG_IMAGE = {
  path: '/social-cover-20261106.jpg',
  width: 1200,
  height: 630,
  type: 'image/jpeg',
  alt: {
    en: 'VIRaTeC — Virtual Innovative Research & Technology Community, Taras Shevchenko National University of Kyiv',
    uk: 'VIRaTeC — Virtual Innovative Research & Technology Community, КНУ імені Тараса Шевченка',
  } satisfies Localized<string>,
} as const;

export interface PageSeo {
  title?: string;
  description: string;
}

export interface PageSeoEntry {
  route: string;
  seo: Localized<PageSeo>;
}

export { DEFAULT_SEO };

const FALLBACK_PAGE_SEO: Partial<Record<string, Localized<PageSeo>>> = {
  [ROUTES.TEACHING_LEARNING]: {
    en: {
      title: 'Teaching & Learning',
      description:
        'VIRaTeC Digital Learning Lab at KNU: interactive trainers and student-created digital resources.',
    },
    uk: {
      title: 'Викладання та навчання',
      description:
        'VIRaTeC Digital Learning Lab при КНУ: інтерактивні тренажери й цифрові продукти студентів.',
    },
  },
  ...(LEARNING_ENABLED
    ? {
        [ROUTES.LEARNING]: {
          en: {
            title: 'Digital Learning Lab',
            description:
              'Interactive units from VIRaTeC at KNU: read charts, explain data and defend a decision in academic English.',
          },
          uk: {
            title: 'Digital Learning Lab',
            description:
              'Інтерактивні юніти VIRaTeC при КНУ: читайте графіки, пояснюйте дані й захищайте рішення англійською.',
          },
        },
      }
    : {}),
  [ROUTES.PEOPLE]: {
    en: {
      title: 'People',
      description:
        'Researchers, lecturers and students of the VIRaTeC community at Taras Shevchenko National University of Kyiv: find people by faculty, interests and role.',
    },
    uk: {
      title: 'Люди',
      description:
        'Дослідники, викладачі та студенти спільноти VIRaTeC у КНУ імені Тараса Шевченка: шукайте людей за факультетом, інтересами та роллю.',
    },
  },
  [ROUTES.EVENTS]: {
    en: {
      title: 'Events',
      description:
        'Upcoming and past VIRaTeC workshops, seminars, guest lectures and international COIL sessions at Taras Shevchenko National University of Kyiv.',
    },
    uk: {
      title: 'Події',
      description:
        'Найближчі та минулі воркшопи, семінари, гостьові лекції та міжнародні COIL-сесії VIRaTeC у Київському національному університеті імені Тараса Шевченка.',
    },
  },
};

export const PAGE_SEO: Partial<Record<string, Localized<PageSeo>>> = {
  ...FALLBACK_PAGE_SEO,
  ...Object.fromEntries(PAGE_SEO_ENTRIES.map(({ route, seo }) => [route, seo])),
};

export const NOINDEX_PATHS: readonly string[] = [
  ROUTES.LOGIN,
  ROUTES.REGISTER,
  ROUTES.FORGOT_PASSWORD,
  ROUTES.VERIFY_EMAIL,
  ROUTES.ACCOUNT,
  ROUTES.ADMIN,
  ROUTES.ADMIN_USERS,
  ROUTES.ADMIN_AUDIT,
  ROUTES.ADMIN_CONTENT,
  ROUTES.ADMIN_LEARNING,
  ROUTES.CERTIFICATE,
  ROUTES.EVENT_UNSUBSCRIBE,
];

export const ROBOTS_INDEX =
  'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';
export const ROBOTS_NOINDEX = 'noindex, follow';

export const SOCIAL_LOCALE: Messages<string> = {
  en: 'en_GB',
  uk: 'uk_UA',
  de: 'de_DE',
  fr: 'fr_FR',
  ar: 'ar_AR',
};

const DESCRIPTION_LIMIT = 160;
const TITLE_LIMIT = 65;

export const normalizePath = (pathname: string) =>
  pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

export const absoluteUrl = (pathname: string, siteUrl: string) =>
  new URL(normalizePath(pathname), siteUrl).href;

export const formatTitle = (title: string | undefined, locale: Locale) => {
  if (!title) return pickLocalized(DEFAULT_TITLE, locale);
  const branded = `${title} — ${SITE_NAME}`;
  return branded.length > TITLE_LIMIT ? title : branded;
};

export const toMetaDescription = (text: string) => {
  const collapsed = text.replace(/\s+/g, ' ').trim();
  if (collapsed.length <= DESCRIPTION_LIMIT) return collapsed;
  const cut = collapsed.slice(0, DESCRIPTION_LIMIT - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,.;:—-]+$/, '')}…`;
};
