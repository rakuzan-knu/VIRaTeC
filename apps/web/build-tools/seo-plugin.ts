import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createServer, type Plugin, type ResolvedConfig, type Rollup } from 'vite';
import { EventStatus, type PublicationDto } from '@viratec/contracts';
import { INTL_LOCALE, pickLocalized, type Locale } from '../src/shared/i18n/model/types';
import type { EventResponse } from '../src/entities/event/model/types';
import { localizeEvent } from '../src/entities/event/lib/localize';
import type { Publication } from '../src/entities/publication/model/types';
import type { Project } from '../src/entities/project/model/types';
import { localizeProject } from '../src/entities/project/lib/localize';
import {
  ROUTES,
  buildEventPath,
  buildProjectPath,
  buildPublicationPath,
  toEnglishPath,
} from '../src/shared/config/routes';
import {
  DEFAULT_SEO,
  OG_IMAGE,
  PAGE_SEO,
  ROBOTS_INDEX,
  ROBOTS_NOINDEX,
  SITE_NAME,
  SOCIAL_LOCALE,
  absoluteUrl,
  formatTitle,
  toMetaDescription,
} from '../src/shared/config/seo';
import { fetchRecords, saveRecords } from './prerender-records';

const HEAD_PLACEHOLDER = '<!--seo-head-->';
const SEO_LOCALE: Locale = 'uk';
const SEO_LOCALES = ['uk', 'en'] as const;
const HTML_LANG = /<html lang="[^"]*"/;
const SPA_FALLBACK_FILE = 'spa.html';
const PUBLICATIONS_MODULE = '/src/entities/publication/model/data.ts';

interface HeadImage {
  url: string;
  alt: string;
  type?: string;
  width?: number;
  height?: number;
}

interface Site {
  url: (pathname: string) => string;
  websiteId: string;
  organizationId: string;
  defaultImage: (locale: Locale) => HeadImage;
}

interface PageHead {
  path?: string;
  base?: string;
  locale: Locale;
  title: string;
  description: string;
  type: 'website' | 'article';
  image: HeadImage;
  noindex?: boolean;
  publishedTime?: string;
  lastmod?: string;
  extraMeta?: { name: string; content: string }[];
  jsonLd?: Record<string, unknown>[];
}

type Page = PageHead & { path: string; base: string };

interface SitemapEntry {
  path: string;
  base: string;
  priority: string;
  changefreq: 'weekly' | 'monthly' | 'yearly';
  lastmod?: string;
}

const escapeAttribute = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const escapeText = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const meta = (attribute: 'name' | 'property', key: string, content: string) =>
  `<meta ${attribute}="${key}" content="${escapeAttribute(content)}" />`;

const localePath = (base: string, locale: Locale) => (locale === 'en' ? toEnglishPath(base) : base);

const otherLocale = (locale: Locale): Locale => (locale === 'en' ? 'uk' : 'en');

const toIsoDate = (value: string | undefined): string | undefined => {
  if (!value) return undefined;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? undefined : new Date(parsed).toISOString().slice(0, 10);
};

const createSite = (siteUrl: string): Site => {
  const url = (pathname: string) => absoluteUrl(pathname, siteUrl);
  return {
    url,
    websiteId: `${url('/')}#website`,
    organizationId: `${url('/')}#organization`,
    defaultImage: (locale: Locale) => ({
      url: url(OG_IMAGE.path),
      alt: pickLocalized(OG_IMAGE.alt, locale),
      type: OG_IMAGE.type,
      width: OG_IMAGE.width,
      height: OG_IMAGE.height,
    }),
  };
};

const organizationGraphJsonLd = (site: Site, locale: Locale): Record<string, unknown> => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'EducationalOrganization',
      '@id': site.organizationId,
      name: 'VIRaTeC',
      alternateName: [
        'Virtual Innovating Research & Technology Community',
        'Virtual Innovative Research & Technology Community',
        'VIRaTeC KNU',
      ],
      url: site.url('/'),
      logo: {
        '@type': 'ImageObject',
        url: site.url('/icon-512.png'),
        width: 512,
        height: 512,
      },
      image: site.url(OG_IMAGE.path),
      email: 'coil.knu@gmail.com',
      foundingDate: '2019',
      description:
        locale === 'en'
          ? 'International educational and research network of Taras Shevchenko National University of Kyiv, founded by the Faculty of Information Technology (FIT) and the Educational and Scientific Institute of Philology (ESIP).'
          : 'Міжнародна освітня та наукова мережа Київського національного університету імені Тараса Шевченка, створена на базі Факультету інформаційних технологій (ФІТ) та Навчально-наукового інституту філології (ННІФ).',
      knowsAbout: [
        'Artificial intelligence',
        'Natural language processing',
        'Computational linguistics',
        'EdTech',
        'Collaborative Online International Learning (COIL)',
        'Cybersecurity',
        'Intercultural communication',
      ],
      sameAs: [
        'https://www.linkedin.com/groups/13199033/',
        'https://www.facebook.com/groups/1654374395202463/',
      ],
      parentOrganization: {
        '@type': 'CollegeOrUniversity',
        name:
          locale === 'en'
            ? 'Taras Shevchenko National University of Kyiv'
            : 'Київський національний університет імені Тараса Шевченка',
        alternateName:
          locale === 'en'
            ? 'Київський національний університет імені Тараса Шевченка'
            : 'Taras Shevchenko National University of Kyiv',
        url: 'https://knu.ua',
      },
      department: [
        {
          '@type': 'Organization',
          name:
            locale === 'en'
              ? 'Faculty of Information Technology (FIT)'
              : 'Факультет інформаційних технологій (ФІТ)',
          url: 'https://fit.knu.ua',
        },
        {
          '@type': 'Organization',
          name:
            locale === 'en'
              ? 'Educational and Scientific Institute of Philology (ESIP)'
              : 'Навчально-науковий інститут філології (ННІФ)',
          url: 'https://philology.knu.ua',
        },
      ],
    },
    {
      '@type': 'WebSite',
      '@id': site.websiteId,
      url: site.url('/'),
      name: 'VIRaTeC',
      alternateName: 'VIRaTeC KNU',
      inLanguage: ['uk-UA', 'en-GB'],
      publisher: { '@id': site.organizationId },
    },
  ],
});

const breadcrumbJsonLd = (
  site: Site,
  items: { name: string; path: string }[],
): Record<string, unknown> => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: site.url(item.path),
  })),
});

const homeLabel = (locale: Locale) => (locale === 'en' ? 'Home' : 'Головна');

const sectionTitle = (route: string, locale: Locale, fallback: string) =>
  (PAGE_SEO[route] && pickLocalized(PAGE_SEO[route], locale).title) ?? fallback;

const alternateLinks = (site: Site, base: string) =>
  [
    ...SEO_LOCALES.map((locale) => [locale, site.url(localePath(base, locale))]),
    ['x-default', site.url(base)],
  ].map(
    ([hreflang, href]) =>
      `<link rel="alternate" hreflang="${hreflang}" href="${escapeAttribute(href)}" />`,
  );

const serializeJsonLd = (data: Record<string, unknown>) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

const renderHead = (
  site: Site,
  {
    path,
    base,
    locale,
    title,
    description,
    type,
    image,
    noindex = false,
    publishedTime,
    extraMeta = [],
    jsonLd = [],
  }: PageHead,
) => {
  const url = path === undefined ? undefined : site.url(path);
  const schemas = [organizationGraphJsonLd(site, locale), ...jsonLd];
  const tags = [
    `<title>${escapeText(title)}</title>`,
    meta('name', 'description', description),
    meta('name', 'robots', noindex ? ROBOTS_NOINDEX : ROBOTS_INDEX),
    url && `<link rel="canonical" href="${escapeAttribute(url)}" />`,
    ...(base === undefined ? [] : alternateLinks(site, base)),
    meta('property', 'og:type', type),
    url && meta('property', 'og:url', url),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:image', image.url),
    image.type && meta('property', 'og:image:type', image.type),
    image.width && meta('property', 'og:image:width', String(image.width)),
    image.height && meta('property', 'og:image:height', String(image.height)),
    meta('property', 'og:image:alt', image.alt),
    meta('property', 'og:locale', SOCIAL_LOCALE[locale]),
    meta('property', 'og:locale:alternate', SOCIAL_LOCALE[otherLocale(locale)]),
    publishedTime && meta('property', 'article:published_time', publishedTime),
    ...extraMeta.map(({ name, content }) => meta('name', name, content)),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', description),
    meta('name', 'twitter:image', image.url),
    meta('name', 'twitter:image:alt', image.alt),
    ...schemas.map(serializeJsonLd),
  ];

  return tags.filter(Boolean).join('\n    ');
};

const COLLECTION_ROUTES = new Set<string>([ROUTES.PUBLICATIONS, ROUTES.PROJECTS, ROUTES.EVENTS]);

const webPageJsonLd = (
  site: Site,
  base: string,
  path: string,
  title: string,
  description: string,
  locale: Locale,
) => ({
  '@context': 'https://schema.org',
  '@type': COLLECTION_ROUTES.has(base) ? 'CollectionPage' : 'WebPage',
  '@id': `${site.url(path)}#webpage`,
  url: site.url(path),
  name: title,
  description,
  inLanguage: INTL_LOCALE[locale],
  isPartOf: { '@id': site.websiteId },
  about: { '@id': site.organizationId },
  primaryImageOfPage: site.defaultImage(locale).url,
});

const publicationJsonLd = (
  site: Site,
  publication: Publication,
  path: string,
  description: string,
  image: string,
  locale: Locale,
) => ({
  '@context': 'https://schema.org',
  '@type': publication.type === 'paper' ? 'ScholarlyArticle' : 'Article',
  '@id': `${site.url(path)}#article`,
  url: site.url(path),
  mainEntityOfPage: site.url(path),
  headline: publication.title,
  description,
  image,
  datePublished: String(publication.year),
  inLanguage: INTL_LOCALE[locale],
  ...(publication.detail?.authors && {
    author: publication.detail.authors.split(/,\s*/).map((name) => ({ '@type': 'Person', name })),
  }),
  ...((publication.detail?.sourceUrl ?? publication.sourceUrl) && {
    sameAs: publication.detail?.sourceUrl ?? publication.sourceUrl,
  }),
  publisher: { '@id': site.organizationId },
  isPartOf: { '@id': site.websiteId },
});

const projectJsonLd = (
  site: Site,
  project: Project,
  path: string,
  description: string,
  locale: Locale,
) => ({
  '@context': 'https://schema.org',
  '@type': 'ResearchProject',
  '@id': `${site.url(path)}#project`,
  url: site.url(path),
  name: project.title,
  description,
  inLanguage: INTL_LOCALE[locale],
  ...(project.tags.length > 0 && { keywords: project.tags.join(', ') }),
  parentOrganization: { '@id': site.organizationId },
  isPartOf: { '@id': site.websiteId },
});

const eventJsonLd = (
  site: Site,
  event: EventResponse,
  path: string,
  title: string,
  description: string,
  locale: Locale,
) => ({
  '@context': 'https://schema.org',
  '@type': 'Event',
  '@id': `${site.url(path)}#event`,
  url: site.url(path),
  name: title,
  description,
  startDate: event.startDate,
  endDate: event.endDate,
  eventStatus:
    event.status === EventStatus.CANCELLED
      ? 'https://schema.org/EventCancelled'
      : 'https://schema.org/EventScheduled',
  eventAttendanceMode: event.isOnline
    ? 'https://schema.org/OnlineEventAttendanceMode'
    : 'https://schema.org/OfflineEventAttendanceMode',
  location: event.isOnline
    ? { '@type': 'VirtualLocation', url: site.url(path) }
    : {
        '@type': 'Place',
        name: event.location || 'Taras Shevchenko National University of Kyiv',
      },
  image: site.defaultImage(locale).url,
  inLanguage: INTL_LOCALE[locale],
  organizer: { '@id': site.organizationId },
  isPartOf: { '@id': site.websiteId },
});

const staticBreadcrumbs = (
  site: Site,
  base: string,
  path: string,
  title: string,
  locale: Locale,
) => {
  const items: { name: string; path: string }[] = [
    { name: homeLabel(locale), path: localePath(ROUTES.HOME, locale) },
  ];
  if (base.startsWith('/about/') && base !== ROUTES.ABOUT_INITIATIVE) {
    items.push({
      name: sectionTitle(ROUTES.ABOUT_INITIATIVE, locale, 'About'),
      path: localePath(ROUTES.ABOUT_INITIATIVE, locale),
    });
  } else if (base.startsWith('/research/') && base !== ROUTES.RESEARCH_AREAS) {
    items.push({
      name: sectionTitle(ROUTES.RESEARCH_AREAS, locale, 'Research'),
      path: localePath(ROUTES.RESEARCH_AREAS, locale),
    });
  }
  items.push({ name: title, path });
  return breadcrumbJsonLd(site, items);
};

const faqJsonLd = (items: { question: string; answer: string }[]): Record<string, unknown> => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: answer,
    },
  })),
});

const pageFaqJsonLd = (base: string, locale: Locale): Record<string, unknown> | undefined => {
  if (base === ROUTES.VIRATEC) {
    return faqJsonLd(
      locale === 'en'
        ? [
            {
              question: 'What is VIRaTeC at Taras Shevchenko National University of Kyiv?',
              answer:
                'VIRaTeC (Virtual Innovative Research & Technology Community) is an international educational and research network founded in 2019 at Taras Shevchenko National University of Kyiv by the Faculty of Information Technology (FIT) and the Educational and Scientific Institute of Philology (ESIP).',
            },
            {
              question: 'What research areas does VIRaTeC focus on?',
              answer:
                'VIRaTeC connects IT, linguistics, and education across Artificial Intelligence, Natural Language Processing (NLP), computational linguistics, cybersecurity, EdTech, English for Specific Purposes (ESP), and intercultural communication.',
            },
          ]
        : [
            {
              question:
                'Що таке VIRaTeC у Київському національному університеті імені Тараса Шевченка?',
              answer:
                'VIRaTeC (Virtual Innovative Research & Technology Community) — це міжнародна освітня та наукова спільнота, заснована у 2019 році на базі Факультету інформаційних технологій (ФІТ) та Навчально-наукового інституту філології (ННІФ) КНУ імені Тараса Шевченка.',
            },
            {
              question: 'Якими напрямами досліджень займається VIRaTeC?',
              answer:
                'VIRaTeC поєднує ІТ, лінгвістику та освіту: штучний інтелект (ШІ), обробку природної мови (NLP), комп’ютерну лінгвістику, кібербезпеку, EdTech, ESP та міжкультурну комунікацію в межах міжнародних COIL-проєктів.',
            },
          ],
    );
  }
  if (base === ROUTES.OPPORTUNITIES) {
    return faqJsonLd(
      locale === 'en'
        ? [
            {
              question: 'How can students join VIRaTeC COIL projects and workshops?',
              answer:
                'Students from KNU and partner universities can join open international COIL projects, research teams, and workshops by registering on viratec.knu.ua or contacting the coordinators at coil.knu@gmail.com.',
            },
            {
              question: 'How can a university or researcher partner with VIRaTeC?',
              answer:
                'Universities and faculty members can propose joint COIL modules, guest lectures, or interdisciplinary research collaborations via the Contact page on viratec.knu.ua.',
            },
          ]
        : [
            {
              question: 'Як студентам долучитися до COIL-проєктів та воркшопів VIRaTeC?',
              answer:
                'Студенти КНУ та університетів-партнерів можуть приєднатися до відкритих міжнародних COIL-проєктів, дослідницьких команд і воркшопів, зареєструвавшись на viratec.knu.ua або написавши на coil.knu@gmail.com.',
            },
            {
              question: 'Як університету чи досліднику стати партнером VIRaTeC?',
              answer:
                'Університети та викладачі можуть запропонувати спільні COIL-модулі, гостьові лекції або міждисциплінарні наукові проєкти через сторінку Контакти на viratec.knu.ua.',
            },
          ],
    );
  }
  return undefined;
};

const staticPages = (site: Site, locale: Locale): Page[] =>
  Object.entries(PAGE_SEO).flatMap(([base, seo]) => {
    if (!seo) return [];
    const path = localePath(base, locale);
    const { title, description } = pickLocalized(seo, locale);
    const fullTitle = formatTitle(title, locale);
    const metaDescription = toMetaDescription(description);
    const faq = pageFaqJsonLd(base, locale);
    const jsonLd =
      base === ROUTES.HOME
        ? []
        : [
            webPageJsonLd(site, base, path, fullTitle, metaDescription, locale),
            staticBreadcrumbs(site, base, path, title ?? fullTitle, locale),
            ...(faq ? [faq] : []),
          ];
    return [
      {
        path,
        base,
        locale,
        title: fullTitle,
        description: metaDescription,
        type: 'website' as const,
        image: site.defaultImage(locale),
        jsonLd,
      },
    ];
  });

const localizePublications = async (
  config: ResolvedConfig,
  publications: PublicationDto[],
): Promise<Record<(typeof SEO_LOCALES)[number], Publication[]>> => {
  if (publications.length === 0) return { uk: [], en: [] };
  const server = await createServer({
    configFile: false,
    root: config.root,
    logLevel: 'error',
    resolve: { alias: config.resolve.alias },
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  });

  try {
    const module = (await server.ssrLoadModule(PUBLICATIONS_MODULE)) as {
      toPublication: (dto: PublicationDto, locale: Locale) => Publication;
    };
    return {
      uk: publications.map((dto) => module.toPublication(dto, 'uk')),
      en: publications.map((dto) => module.toPublication(dto, 'en')),
    };
  } finally {
    await server.close();
  }
};

const findEmittedAsset = (site: Site, bundle: Rollup.OutputBundle, source: string | undefined) => {
  if (!source) return undefined;
  const relative = source.replace(/^\//, '');
  const asset = Object.values(bundle).find(
    (output): output is Rollup.OutputAsset =>
      output.type === 'asset' && output.originalFileNames.some((name) => name.endsWith(relative)),
  );
  return asset && site.url(`/${asset.fileName}`);
};

const publicationPages = (
  site: Site,
  publications: Publication[],
  bundle: Rollup.OutputBundle,
  locale: Locale,
) =>
  publications.map((publication): Page => {
    const base = buildPublicationPath(publication.slug);
    const path = localePath(base, locale);
    const title = formatTitle(publication.title, locale);
    const description = toMetaDescription(publication.detail?.lead ?? publication.excerpt);
    const coverUrl = findEmittedAsset(site, bundle, publication.image);
    const image = coverUrl ? { url: coverUrl, alt: publication.title } : site.defaultImage(locale);

    const citationMeta: { name: string; content: string }[] = [
      { name: 'citation_title', content: publication.title },
      { name: 'citation_publication_date', content: String(publication.year) },
      {
        name: 'citation_publisher',
        content: 'VIRaTeC, Taras Shevchenko National University of Kyiv',
      },
      { name: 'citation_language', content: locale },
      { name: 'citation_public_url', content: site.url(path) },
      ...(publication.detail?.authors
        ? publication.detail.authors
            .split(/,\s*/)
            .filter(Boolean)
            .map((author) => ({ name: 'citation_author', content: author }))
        : []),
    ];

    return {
      path,
      base,
      locale,
      title,
      description,
      type: 'article',
      image,
      publishedTime: `${publication.year}-01-01`,
      lastmod: `${publication.year}-01-01`,
      extraMeta: citationMeta,
      jsonLd: [
        publicationJsonLd(site, publication, path, description, image.url, locale),
        breadcrumbJsonLd(site, [
          { name: homeLabel(locale), path: localePath(ROUTES.HOME, locale) },
          {
            name: sectionTitle(ROUTES.PUBLICATIONS, locale, 'Publications'),
            path: localePath(ROUTES.PUBLICATIONS, locale),
          },
          { name: publication.title, path },
        ]),
      ],
    };
  });

const projectPages = (site: Site, projects: Project[], locale: Locale) =>
  projects.map((source): Page => {
    const project = localizeProject(source, locale);
    const base = buildProjectPath(project.id);
    const path = localePath(base, locale);
    const description = toMetaDescription(project.description);
    const image = project.coverUrl?.startsWith('https://')
      ? { url: project.coverUrl, alt: project.coverAlt ?? project.title }
      : site.defaultImage(locale);

    return {
      path,
      base,
      locale,
      title: formatTitle(project.title, locale),
      description,
      type: 'article',
      image,
      lastmod: toIsoDate(project.updatedAt ?? project.createdAt),
      jsonLd: [
        projectJsonLd(site, project, path, description, locale),
        breadcrumbJsonLd(site, [
          { name: homeLabel(locale), path: localePath(ROUTES.HOME, locale) },
          {
            name: sectionTitle(ROUTES.PROJECTS, locale, 'Projects'),
            path: localePath(ROUTES.PROJECTS, locale),
          },
          { name: project.title, path },
        ]),
      ],
    };
  });

const eventPages = (site: Site, events: EventResponse[], locale: Locale) =>
  events.map((source): Page => {
    const event = localizeEvent(source, locale);
    const base = buildEventPath(event.id);
    const path = localePath(base, locale);
    const description = toMetaDescription(event.description);

    return {
      path,
      base,
      locale,
      title: formatTitle(event.title, locale),
      description,
      type: 'article',
      image: site.defaultImage(locale),
      lastmod: toIsoDate(event.startDate),
      jsonLd: [
        eventJsonLd(site, source, path, event.title, description, locale),
        breadcrumbJsonLd(site, [
          { name: homeLabel(locale), path: localePath(ROUTES.HOME, locale) },
          {
            name: sectionTitle(ROUTES.EVENTS, locale, 'Events'),
            path: localePath(ROUTES.EVENTS, locale),
          },
          { name: event.title, path },
        ]),
      ],
    };
  });

const renderSitemap = (site: Site, entries: SitemapEntry[]) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries.map(({ path, base, priority, changefreq, lastmod }) =>
      [
        `  <url><loc>${escapeText(site.url(path))}</loc>`,
        ...SEO_LOCALES.map(
          (locale) =>
            `<xhtml:link rel="alternate" hreflang="${locale}" href="${escapeAttribute(site.url(localePath(base, locale)))}" />`,
        ),
        `<xhtml:link rel="alternate" hreflang="x-default" href="${escapeAttribute(site.url(base))}" />`,
        lastmod ? `<lastmod>${lastmod}</lastmod>` : '',
        `<changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`,
      ].join(''),
    ),
    '</urlset>',
    '',
  ].join('\n');

const renderLlmsTxt = (
  site: Site,
  publications: Publication[],
  projects: Project[],
  events: EventResponse[],
) => {
  const lines = [
    '# VIRaTeC — Virtual Innovative Research & Technology Community',
    '',
    '> International research and education community at Taras Shevchenko National University of Kyiv (Faculty of Information Technology & Educational and Scientific Institute of Philology), uniting students, educators, and researchers across AI, NLP, EdTech, cybersecurity, and COIL.',
    '',
    '## Key Pages (English)',
    `- [Home](${site.url('/en')}): Overview of VIRaTeC at KNU`,
    `- [About the Initiative](${site.url('/en/about')}): Mission, history since 2019, and values`,
    `- [About VIRaTeC](${site.url('/en/about/viratec')}): Community structure and 10-country network`,
    `- [Global Collaboration Framework](${site.url('/en/about/global-collaboration-framework')}): Partner university programs`,
    `- [Research Areas](${site.url('/en/research/areas')}): AI, NLP, cybersecurity, ESP, intercultural communication`,
    `- [Projects](${site.url('/en/research/projects')}): International COIL and research projects`,
    `- [Publications](${site.url('/en/publications')}): Academic papers, conference talks, and news`,
    `- [Events](${site.url('/en/events')}): Workshops, seminars, and guest lectures`,
    `- [Opportunities](${site.url('/en/opportunities')}): Open calls for students, researchers, and universities`,
    `- [Contact](${site.url('/en/contact')}): Contact VIRaTeC at KNU (coil.knu@gmail.com)`,
    '',
    `## Ukrainian Version`,
    `- Main site (default locale): ${site.url('/')}`,
    `- Sitemap: ${site.url('/sitemap.xml')}`,
  ];

  if (projects.length > 0) {
    lines.push('', '## Research Projects');
    for (const source of projects.slice(0, 30)) {
      const project = localizeProject(source, 'en');
      lines.push(
        `- [${project.title}](${site.url(toEnglishPath(buildProjectPath(project.id)))}): ${toMetaDescription(project.description)}`,
      );
    }
  }

  if (publications.length > 0) {
    lines.push('', '## Publications');
    for (const pub of publications.slice(0, 30)) {
      lines.push(
        `- [${pub.title} (${pub.year})](${site.url(toEnglishPath(buildPublicationPath(pub.slug)))}): ${toMetaDescription(pub.detail?.lead ?? pub.excerpt)}`,
      );
    }
  }

  if (events.length > 0) {
    lines.push('', '## Events');
    for (const source of events.slice(0, 20)) {
      const event = localizeEvent(source, 'en');
      lines.push(
        `- [${event.title}](${site.url(toEnglishPath(buildEventPath(event.id)))}): ${toMetaDescription(event.description)}`,
      );
    }
  }

  lines.push('');
  return lines.join('\n');
};

const sitemapEntry = ({ path, base, lastmod }: Page): SitemapEntry => {
  if (base === ROUTES.HOME) return { path, base, priority: '1.0', changefreq: 'weekly', lastmod };
  if (base.startsWith(ROUTES.PUBLICATIONS + '/'))
    return { path, base, priority: '0.6', changefreq: 'yearly', lastmod };
  if (base.startsWith(ROUTES.PROJECTS + '/'))
    return { path, base, priority: '0.6', changefreq: 'monthly', lastmod };
  if (base.startsWith(ROUTES.EVENTS + '/'))
    return { path, base, priority: '0.7', changefreq: 'weekly', lastmod };
  if (
    [ROUTES.TERMS, ROUTES.PRIVACY, ROUTES.COOKIES, ROUTES.GUIDELINES].some(
      (legal) => legal === base,
    )
  ) {
    return { path, base, priority: '0.2', changefreq: 'yearly', lastmod };
  }
  return { path, base, priority: '0.8', changefreq: 'monthly', lastmod };
};

const toHtmlFileName = (path: string) =>
  path === ROUTES.HOME ? 'index.html' : `${path.slice(1)}.html`;

const homeHead = (site: Site): PageHead => ({
  path: ROUTES.HOME,
  base: ROUTES.HOME,
  locale: SEO_LOCALE,
  title: formatTitle(undefined, SEO_LOCALE),
  description: toMetaDescription(pickLocalized(DEFAULT_SEO, SEO_LOCALE).description),
  type: 'website',
  image: site.defaultImage(SEO_LOCALE),
});

export function seoPlugin(siteUrl: string): Plugin {
  const site = createSite(siteUrl);
  let config: ResolvedConfig;

  return {
    name: 'viratec-seo',
    enforce: 'post',
    configResolved(resolved) {
      config = resolved;
    },
    transformIndexHtml(html) {
      return config.command === 'serve'
        ? html.replace(HEAD_PLACEHOLDER, renderHead(site, homeHead(site)))
        : html;
    },
    async writeBundle({ dir }) {
      if (!dir) return;
      const robotsPath = join(dir, 'robots.txt');
      const robots = await readFile(robotsPath, 'utf8');
      await writeFile(
        robotsPath,
        robots.replace(/^Sitemap:.*$/m, `Sitemap: ${site.url('/sitemap.xml')}`),
      );
    },
    async generateBundle(_, bundle) {
      const template = bundle['index.html'];
      if (template?.type !== 'asset' || typeof template.source !== 'string') return;
      const html = template.source;
      if (!html.includes(HEAD_PLACEHOLDER)) {
        this.error(`index.html must contain ${HEAD_PLACEHOLDER}`);
      }

      const records = await fetchRecords(site.url, (message) => this.warn(message));
      await saveRecords(config.root, records);
      const publications = await localizePublications(config, records.publications);
      const pages = SEO_LOCALES.flatMap((locale) => [
        ...staticPages(site, locale),
        ...publicationPages(site, publications[locale], bundle, locale),
        ...projectPages(site, records.projects, locale),
        ...eventPages(site, records.events, locale),
      ]);

      for (const page of pages) {
        const source = html
          .replace(HEAD_PLACEHOLDER, renderHead(site, page))
          .replace(HTML_LANG, `<html lang="${page.locale}"`);
        if (page.path === ROUTES.HOME) {
          template.source = source;
        } else {
          this.emitFile({ type: 'asset', fileName: toHtmlFileName(page.path), source });
        }
      }

      const fallbackHead: PageHead = {
        ...homeHead(site),
        path: undefined,
        base: undefined,
        title: SITE_NAME,
        noindex: true,
      };
      this.emitFile({
        type: 'asset',
        fileName: SPA_FALLBACK_FILE,
        source: html.replace(HEAD_PLACEHOLDER, renderHead(site, fallbackHead)),
      });

      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: renderSitemap(site, pages.map(sitemapEntry)),
      });

      this.emitFile({
        type: 'asset',
        fileName: 'llms.txt',
        source: renderLlmsTxt(site, publications.en, records.projects, records.events),
      });
    },
  };
}
