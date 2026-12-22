import type { ReactNode } from 'react';
import { Link } from '@/shared/ui/localized-link';
import { cn } from '@/shared/lib';
import { Eyebrow } from '@/shared/ui/eyebrow';
import { HeaderSpacer } from '@/shared/ui/header-spacer';
import { SplitWords, countWords } from '@/shared/ui/split-words';
import { defineMessages, useLocalized } from '@/shared/i18n';
import contactGlow from '@/shared/assets/icons/contact-glow.svg';
import { IntroGlobe, type GlobeMode } from './IntroGlobe';

export type PageIntroTone = 'blue' | 'teal' | 'glow';

export type BreadcrumbItem = string | { label: string; to: string };

interface PageIntroProps {
  breadcrumb?: BreadcrumbItem[];
  eyebrow?: string;
  title: string;
  accent?: string;
  description: string;
  tone?: PageIntroTone;
  descriptionClassName?: string;
  className?: string;
  globe?: GlobeMode;
  globePartner?: string | null;
  onGlobePartnerChange?: (slug: string | null) => void;
  onShowPartnerDetails?: (slug: string) => void;
  children?: ReactNode;
}

const PAGE_INTRO_MESSAGES = defineMessages({
  en: { breadcrumb: 'Breadcrumb' },
  uk: { breadcrumb: 'Навігаційний ланцюжок' },
  de: { breadcrumb: 'Brotkrümelnavigation' },
  fr: { breadcrumb: 'Fil d’Ariane' },
  ar: { breadcrumb: 'مسار التنقل' },
});

export function PageIntro({
  breadcrumb,
  eyebrow,
  title,
  accent,
  description,
  tone = 'blue',
  descriptionClassName,
  className,
  globe = 'interactive',
  globePartner,
  onGlobePartnerChange,
  onShowPartnerDetails,
  children,
}: PageIntroProps) {
  const t = useLocalized(PAGE_INTRO_MESSAGES);

  return (
    <div data-tone={tone} className="relative">
      {tone === 'glow' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[120px] left-[45%] h-[420px] w-[560px] lg:left-[57%] lg:h-[560px] lg:w-[760px]"
        >
          <div className="absolute inset-x-[-10.53%] inset-y-[-14.29%]">
            <img src={contactGlow} alt="" className="block size-full max-w-none" />
          </div>
        </div>
      )}

      <HeaderSpacer />

      <div
        className={cn(
          'intro-cascade pointer-events-none relative z-10 mx-auto flex max-w-[1440px] flex-col items-start gap-5 px-5 pt-12 pb-14 lg:gap-7 lg:px-[85px] lg:pt-[120px] lg:pb-[112px] [&>*:not(h1)]:pointer-events-auto [&>h1_span]:pointer-events-auto',
          className,
        )}
      >
        {breadcrumb && (
          <nav aria-label={t.breadcrumb}>
            <ol className="flex flex-wrap items-center text-[13px] text-viratec-subtle lg:text-sm">
              {breadcrumb.map((item, index) => (
                <li key={typeof item === 'string' ? item : item.to} className="flex items-center">
                  {index > 0 && (
                    <span aria-hidden="true" className="px-2">
                      /
                    </span>
                  )}
                  {typeof item === 'string' ? (
                    <span aria-current={index === breadcrumb.length - 1 ? 'page' : undefined}>
                      {item}
                    </span>
                  ) : (
                    <Link
                      to={item.to}
                      className="inline-flex min-h-6 items-center rounded py-0.5 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-viratec-lime"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1
          dir="auto"
          className="max-w-[780px] font-display text-[44px] leading-[46px] font-medium tracking-[-0.035em] text-white lg:text-[88px] lg:leading-[88px]"
        >
          <SplitWords text={title} />
          {accent && (
            <>
              {' '}
              <br />
              <span className="text-white/50">
                <SplitWords text={accent} offset={countWords(title)} />
              </span>
            </>
          )}
        </h1>
        <p
          className={cn(
            'max-w-[62ch] text-[17px] leading-[27px] text-viratec-muted lg:max-w-[720px] lg:text-[21px] lg:leading-[33px]',
            descriptionClassName,
          )}
        >
          {description}
        </p>
        {children}
      </div>

      {tone !== 'glow' && (
        <IntroGlobe
          mode={globe}
          partner={globePartner}
          onPartnerChange={onGlobePartnerChange}
          onShowDetails={onShowPartnerDetails}
        />
      )}
    </div>
  );
}
