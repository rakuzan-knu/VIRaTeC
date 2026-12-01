import { useParams } from 'react-router-dom';
import { SavedItemKind } from '@viratec/contracts';
import { SaveButton } from '@/features/save-item';
import { ROUTES } from '@/shared/config/routes';
import { PageSection } from '@/shared/ui/page-section';
import { SectionHeader } from '@/shared/ui/section-header';
import { FactsCard } from '@/shared/ui/facts-card';
import { MediaPlaceholder } from '@/shared/ui/media-placeholder';
import { ResponsiveImage } from '@/shared/ui/responsive-image';
import { ButtonArrow, LinkButton, linkButtonClassName } from '@/shared/ui/link-button';
import {
  RelatedPublicationCard,
  findPublication,
  usePublicationLabels,
  usePublications,
  type Publication,
  InlineText,
  type PublicationBlock,
} from '@/entities/publication';
import { PageIntro, type BreadcrumbItem } from '@/widgets/page-intro';
import { SiteHeader } from '@/widgets/site-header';
import { PageLayout } from '@/widgets/page-layout';
import { SiteFooter } from '@/widgets/site-footer';
import { cn, useSeo } from '@/shared/lib';
import { safeHref } from '@/shared/lib/safeHref';
import { defineMessages, useCommonMessages, useLocalized } from '@/shared/i18n';
import { ListFeedback } from '@/shared/ui/list-feedback';

const PUBLICATION_DETAIL_MESSAGES = defineMessages({
  en: {
    publicationsAndMedia: 'Publications & Media',
    publications: 'Publications',
    published: 'Published',
    authors: 'Authors',
    aboutPublication: 'About this publication',
    downloadPdf: 'Download PDF',
    openSource: 'Open source',
    loadingTitle: 'Loading publication…',
    loadingDescription: 'Fetching the publication.',
    loadError: 'We couldn’t load this publication.',
    notFoundTitle: 'Publication not found',
    notFoundDescription: 'The publication may have been moved or is no longer available.',
    allPublications: 'All publications',
    relatedEyebrow: 'Related',
    relatedTitle: 'More publications',
  },
  uk: {
    publicationsAndMedia: 'Публікації та медіа',
    publications: 'Публікації',
    published: 'Опубліковано',
    authors: 'Автори',
    aboutPublication: 'Про публікацію',
    downloadPdf: 'Завантажити PDF',
    openSource: 'Відкрити джерело',
    loadingTitle: 'Завантаження публікації…',
    loadingDescription: 'Отримуємо публікацію.',
    loadError: 'Не вдалося завантажити цю публікацію.',
    notFoundTitle: 'Публікацію не знайдено',
    notFoundDescription: 'Можливо, публікацію перемістили або вона більше не доступна.',
    allPublications: 'Усі публікації',
    relatedEyebrow: 'Схожі матеріали',
    relatedTitle: 'Більше публікацій',
  },
  de: {
    publicationsAndMedia: 'Publikationen & Medien',
    publications: 'Publikationen',
    published: 'Veröffentlicht',
    authors: 'Autorinnen und Autoren',
    aboutPublication: 'Über diese Publikation',
    downloadPdf: 'PDF herunterladen',
    openSource: 'Quelle öffnen',
    loadingTitle: 'Publikation wird geladen…',
    loadingDescription: 'Die Publikation wird abgerufen.',
    loadError: 'Diese Publikation konnte nicht geladen werden.',
    notFoundTitle: 'Publikation nicht gefunden',
    notFoundDescription:
      'Die Publikation wurde möglicherweise verschoben oder ist nicht mehr verfügbar.',
    allPublications: 'Alle Publikationen',
    relatedEyebrow: 'Verwandt',
    relatedTitle: 'Weitere Publikationen',
  },
  fr: {
    publicationsAndMedia: 'Publications & médias',
    publications: 'Publications',
    published: 'Publié',
    authors: 'Auteurs',
    aboutPublication: 'À propos de cette publication',
    downloadPdf: 'Télécharger le PDF',
    openSource: 'Ouvrir la source',
    loadingTitle: 'Chargement de la publication…',
    loadingDescription: 'Récupération de la publication.',
    loadError: 'Impossible de charger cette publication.',
    notFoundTitle: 'Publication introuvable',
    notFoundDescription: 'La publication a peut-être été déplacée ou n’est plus disponible.',
    allPublications: 'Toutes les publications',
    relatedEyebrow: 'Associées',
    relatedTitle: 'Plus de publications',
  },
  ar: {
    publicationsAndMedia: 'المنشورات والإعلام',
    publications: 'المنشورات',
    published: 'تاريخ النشر',
    authors: 'المؤلفون',
    aboutPublication: 'عن هذا المنشور',
    downloadPdf: 'تنزيل PDF',
    openSource: 'فتح المصدر',
    loadingTitle: 'جارٍ تحميل المنشور…',
    loadingDescription: 'جارٍ جلب المنشور.',
    loadError: 'تعذّر تحميل هذا المنشور.',
    notFoundTitle: 'المنشور غير موجود',
    notFoundDescription: 'ربما تم نقل المنشور أو لم يعد متاحًا.',
    allPublications: 'جميع المنشورات',
    relatedEyebrow: 'ذات صلة',
    relatedTitle: 'مزيد من المنشورات',
  },
});

function ArticleBlock({ block }: { block: PublicationBlock }) {
  if (block.kind === 'heading') {
    return (
      <h2 className="pt-1 font-display text-2xl leading-[30px] font-medium tracking-[-0.02em] text-white lg:text-[32px] lg:leading-[38px]">
        <InlineText text={block.text} />
      </h2>
    );
  }
  if (block.kind === 'quote') {
    return (
      <blockquote className="flex flex-col gap-2 border-s-[3px] border-viratec-accent ps-6">
        <p className="font-display text-xl leading-8 tracking-[-0.015em] text-white lg:text-[26px] lg:leading-9">
          <InlineText text={block.text} />
        </p>
        {block.author && (
          <footer className="text-sm leading-5 text-viratec-subtle">{block.author}</footer>
        )}
      </blockquote>
    );
  }
  if (block.kind === 'list') {
    const ListTag = block.ordered ? 'ol' : 'ul';
    return (
      <ListTag
        className={cn(
          'flex flex-col gap-2 ps-6 text-base leading-[26px] text-viratec-muted marker:text-viratec-accent lg:text-[17px] lg:leading-7',
          block.ordered ? 'list-decimal' : 'list-disc',
        )}
      >
        {block.items.map((item, index) => (
          <li key={index}>
            <InlineText text={item} />
          </li>
        ))}
      </ListTag>
    );
  }
  if (block.kind === 'image') {
    return (
      <figure className="flex flex-col gap-3">
        <ResponsiveImage
          src={block.url}
          sizes="(min-width: 1440px) 1270px, 100vw"
          alt={block.alt}
          loading="lazy"
          decoding="async"
          className="w-full rounded-[24px] object-cover lg:rounded-[32px]"
        />
        {block.caption && (
          <figcaption className="text-sm leading-5 text-viratec-subtle">{block.caption}</figcaption>
        )}
      </figure>
    );
  }
  return (
    <p className="text-base leading-[26px] text-viratec-muted lg:text-[17px] lg:leading-7">
      <InlineText text={block.text} />
    </p>
  );
}

const blockKey = (block: PublicationBlock, index: number) =>
  block.kind === 'image'
    ? `${block.kind}-${block.url}`
    : block.kind === 'list'
      ? `${block.kind}-${index}`
      : `${block.kind}-${block.text}`;

function PublicationBody({ publication }: { publication: Publication }) {
  const { detail } = publication;
  const t = useLocalized(PUBLICATION_DETAIL_MESSAGES);
  const common = useCommonMessages();
  const labels = usePublicationLabels();
  const typeLabel = labels.type[publication.type];
  const pdfHref = safeHref(detail?.pdfUrl);
  const detailSourceHref = safeHref(detail?.sourceUrl);
  const sourceHref = safeHref(publication.sourceUrl);
  const meta = detail
    ? [detail.formatLabel, detail.publishedOn, detail.readTime]
    : [typeLabel, String(publication.year)];

  const facts = detail
    ? [
        { label: common.type, value: detail.kindLabel },
        { label: t.published, value: detail.publishedOn },
        { label: t.authors, value: detail.authors },
        { label: common.source, value: detail.sourceLabel },
      ]
    : [
        { label: common.type, value: typeLabel },
        { label: common.year, value: String(publication.year) },
        { label: common.source, value: publication.source },
      ];

  return (
    <PageSection containerClassName="lg:flex-row lg:items-start lg:gap-16">
      <article className="flex flex-1 flex-col gap-5">
        <p className="flex flex-wrap items-center gap-3 text-sm leading-5 text-viratec-subtle">
          {meta.map((item, index) => (
            <span key={item} className="flex items-center gap-3">
              {index > 0 && <span aria-hidden="true">·</span>}
              <span className={index === 0 ? 'text-viratec-accent' : undefined}>{item}</span>
            </span>
          ))}
        </p>
        <MediaPlaceholder
          src={publication.image}
          alt={publication.coverAlt}
          focus={publication.imageFocus}
          label={typeLabel}
          sizes="(min-width: 1440px) 1270px, 100vw"
          className="h-[220px] rounded-[24px] lg:h-[420px] lg:rounded-[32px]"
        />
        {detail ? (
          detail.blocks.map((block, index) => (
            <ArticleBlock key={blockKey(block, index)} block={block} />
          ))
        ) : (
          <ArticleBlock block={{ kind: 'paragraph', text: publication.excerpt }} />
        )}
      </article>
      <FactsCard
        title={t.aboutPublication}
        facts={facts}
        actions={
          detail && (pdfHref || detailSourceHref) ? (
            <div className="flex flex-col gap-3">
              {pdfHref && (
                <a
                  href={pdfHref}
                  target="_blank"
                  rel="noreferrer"
                  className={linkButtonClassName({ className: 'w-full' })}
                >
                  {t.downloadPdf}
                  <ButtonArrow />
                </a>
              )}
              {detailSourceHref && (
                <a
                  href={detailSourceHref}
                  target="_blank"
                  rel="noreferrer"
                  className={linkButtonClassName({ variant: 'secondary', className: 'w-full' })}
                >
                  {t.openSource}
                  <ButtonArrow />
                </a>
              )}
            </div>
          ) : sourceHref ? (
            <a
              href={sourceHref}
              target="_blank"
              rel="noreferrer"
              className={linkButtonClassName({ variant: 'secondary', className: 'w-full' })}
            >
              {t.openSource}
              <ButtonArrow />
            </a>
          ) : undefined
        }
      />
    </PageSection>
  );
}

export function PublicationDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { publications, isPending, isError, retry } = usePublications();
  const publication = findPublication(publications, slug);
  const t = useLocalized(PUBLICATION_DETAIL_MESSAGES);
  const common = useCommonMessages();
  const labels = usePublicationLabels();
  useSeo(publication?.title ?? (isPending ? t.loadingTitle : t.notFoundTitle), {
    description: publication && (publication.detail?.lead ?? publication.excerpt),
    image: publication?.image,
    type: 'article',
    noindex: !publication && !isPending,
  });

  const breadcrumbRoot: BreadcrumbItem[] = [
    t.publicationsAndMedia,
    { label: t.publications, to: ROUTES.PUBLICATIONS },
  ];

  if (!publication) {
    return (
      <PageLayout
        header={<SiteHeader />}
        footer={<SiteFooter />}
        intro={
          <PageIntro
            breadcrumb={breadcrumbRoot}
            title={isPending ? t.loadingTitle : isError ? t.loadError : t.notFoundTitle}
            description={isPending ? t.loadingDescription : t.notFoundDescription}
            className="lg:pb-16"
          >
            {!isPending && !isError && (
              <LinkButton
                to={ROUTES.PUBLICATIONS}
                variant="secondary"
                className="mt-2 w-full sm:w-auto"
              >
                {t.allPublications}
              </LinkButton>
            )}
          </PageIntro>
        }
      >
        {isError && (
          <PageSection>
            <ListFeedback message={t.loadError} actionLabel={common.tryAgain} onAction={retry} />
          </PageSection>
        )}
      </PageLayout>
    );
  }

  const related = publications.filter((item) => item.slug !== publication.slug).slice(0, 3);

  return (
    <PageLayout
      header={<SiteHeader />}
      footer={<SiteFooter />}
      intro={
        <PageIntro
          breadcrumb={[...breadcrumbRoot, labels.type[publication.type]]}
          title={publication.detail?.heroTitle ?? publication.title}
          accent={publication.detail?.heroAccent}
          description={publication.detail?.lead ?? publication.source}
          descriptionClassName="lg:max-w-[680px]"
          className="lg:pb-16"
        >
          <SaveButton item={{ kind: SavedItemKind.PUBLICATION, refId: publication.slug }} />
        </PageIntro>
      }
    >
      <PublicationBody publication={publication} />
      <PageSection tone="surface" aria-labelledby="related-title">
        <SectionHeader id="related-title" eyebrow={t.relatedEyebrow} title={t.relatedTitle} />
        <ul className="grid gap-6 lg:grid-cols-3">
          {related.map((item) => (
            <li key={item.slug}>
              <RelatedPublicationCard publication={item} />
            </li>
          ))}
        </ul>
      </PageSection>
    </PageLayout>
  );
}
