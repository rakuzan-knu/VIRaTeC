import { useState, type ReactNode } from 'react';
import { Link } from '@/shared/ui/localized-link';
import { HOTKEYS, cn, useShortcutsHelpStore } from '@/shared/lib';
import { ROUTES } from '@/shared/config/routes';
import {
  CONTACT_EMAIL,
  SOCIAL_LINKS,
  useNavigation,
  type NavGroup,
} from '@/shared/config/navigation';
import { LANGUAGE_NAMES, LOCALES, isLocale, useCommonMessages, useLocalized } from '@/shared/i18n';
import { Logo } from '@/shared/ui/logo';
import { OptionalLink } from '@/shared/ui/optional-link';
import languageGlobe from '@/shared/assets/icons/language-globe.svg';
import chevronDown from '@/shared/assets/icons/chevron-down.svg';
import linkedinIcon from '@/shared/assets/icons/linkedin.svg';
import scholarIcon from '@/shared/assets/icons/google-scholar.svg';
import { AlternateLanguageLink } from './AlternateLanguageLink';
import { FOOTER_MESSAGES } from '../model/messages';
import { useLanguageSwitch } from '../model/useLanguageSwitch';

const LANGUAGES = LOCALES.map((value) => ({ value, label: LANGUAGE_NAMES[value] }));

const CONTACT_SECTION_ID = 'contact';

const LABEL_CLASS = 'text-[13px] font-medium leading-[18px] text-white';
const LINK_CLASS =
  'inline-flex min-h-6 items-center rounded py-0.5 text-sm leading-5 text-viratec-muted transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-viratec-lime';
const ICON_LINK_CLASS =
  'flex size-11 items-center justify-center rounded-full border border-white/10 bg-white/4 transition-colors hover:border-white/22 hover:bg-white/10';

function ContactLinks() {
  const common = useCommonMessages();

  return (
    <>
      <li>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="inline-flex min-h-6 items-center rounded-sm py-0.5 text-sm leading-5 text-viratec-cyan underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-viratec-cyan"
        >
          {CONTACT_EMAIL}
        </a>
      </li>
      <li className="w-[200px] text-sm leading-5 text-viratec-soft">
        {common.university}, {common.kyivUkraine}
      </li>
    </>
  );
}

function GroupLinks({ group }: { group: NavGroup }) {
  return group.items.map((item) => (
    <li key={item.to}>
      <Link to={item.to} className={LINK_CLASS}>
        {item.label}
      </Link>
    </li>
  ));
}

interface AccordionSectionProps {
  id: string;
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
  isLast?: boolean;
}

function AccordionSection({
  id,
  title,
  isOpen,
  onToggle,
  children,
  isLast,
}: AccordionSectionProps) {
  const panelId = `footer-${id}`;

  return (
    <div className={cn('border-t border-white/8', isLast && 'border-b')}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between rounded-md py-5 text-base leading-[22px] font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-viratec-lime"
      >
        {title}
        <img
          src={chevronDown}
          alt=""
          className={cn('transition-transform duration-200', isOpen && 'rotate-180')}
        />
      </button>
      {isOpen && (
        <ul id={panelId} className="flex flex-col gap-1.5 pb-[18px]">
          {children}
        </ul>
      )}
    </div>
  );
}

function LanguageSelect({ label }: { label: string }) {
  const { locale, switchLanguage } = useLanguageSwitch();

  return (
    <div className="flex flex-col gap-2.5">
      <label htmlFor="footer-language" className={LABEL_CLASS}>
        {label}
      </label>
      <div className="relative w-full min-[800px]:w-60">
        <img
          src={languageGlobe}
          alt=""
          className="pointer-events-none absolute top-1/2 start-3.5 -translate-y-1/2"
        />
        <select
          id="footer-language"
          value={locale}
          onChange={(event) => {
            if (isLocale(event.target.value)) switchLanguage(event.target.value);
          }}
          className="w-full cursor-pointer appearance-none rounded-full border border-white/10 bg-white/4 py-[11px] pe-10 ps-10 text-sm leading-5 text-white transition-colors hover:border-white/22 focus-visible:border-viratec-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-viratec-lime"
        >
          {LANGUAGES.map((option) => (
            <option
              key={option.value}
              value={option.value}
              lang={option.value}
              className="bg-viratec-bg"
            >
              {option.label}
            </option>
          ))}
        </select>
        <img
          src={chevronDown}
          alt=""
          className="pointer-events-none absolute top-1/2 end-3.5 -translate-y-1/2"
        />
      </div>
    </div>
  );
}

export function SiteFooter() {
  const [openSection, setOpenSection] = useState<string | null>(null);
  const t = useLocalized(FOOTER_MESSAGES);
  const common = useCommonMessages();
  const navigation = useNavigation();
  const openShortcutsHelp = useShortcutsHelpStore((state) => state.setOpen);

  const linkGroups = [navigation.about, navigation.research, navigation.explore];
  const legalLinks = [
    { label: common.termsOfService, to: ROUTES.TERMS },
    { label: common.privacyPolicy, to: ROUTES.PRIVACY },
    { label: common.cookiePolicy, to: ROUTES.COOKIES },
    { label: common.communityGuidelines, to: ROUTES.GUIDELINES },
  ];

  const toggleSection = (id: string) => setOpenSection((current) => (current === id ? null : id));

  return (
    <footer className="overflow-hidden border-t border-white/8 bg-viratec-night font-viratec">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-5 pt-14 pb-8 min-[800px]:gap-16 min-[800px]:px-[85px] min-[800px]:pt-24 min-[800px]:pb-10">
        <div className="flex flex-col gap-8 min-[800px]:gap-14 lg:flex-row lg:justify-between">
          <div className="flex flex-col gap-5 min-[800px]:gap-6">
            <Link
              to={ROUTES.HOME}
              aria-label={common.homeAriaLabel}
              className="w-fit rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-viratec-lime"
            >
              <Logo className="w-[180px]" />
            </Link>
            <p className="max-w-80 text-sm leading-[22px] text-viratec-subtle">{t.tagline}</p>

            <LanguageSelect label={t.language} />

            <div className="flex flex-col gap-2.5">
              <p className={LABEL_CLASS}>{t.followUs}</p>
              <div className="flex gap-2.5">
                <OptionalLink
                  href={SOCIAL_LINKS.linkedinGroup}
                  label="LinkedIn"
                  showTooltip
                  className={ICON_LINK_CLASS}
                  unavailableClassName="hover:bg-white/6"
                >
                  <img src={linkedinIcon} alt="" />
                </OptionalLink>
                <OptionalLink
                  href={SOCIAL_LINKS.orcid}
                  label="ORCID"
                  showTooltip
                  className={cn(ICON_LINK_CLASS, 'text-[13px] leading-4 font-medium text-white')}
                  unavailableClassName="hover:bg-white/6"
                >
                  <span aria-hidden="true" className="before:content-['iD']" />
                </OptionalLink>
                <OptionalLink
                  href={SOCIAL_LINKS.scopus}
                  label="Scopus"
                  showTooltip
                  className={cn(ICON_LINK_CLASS, 'text-[13px] leading-4 font-medium text-white')}
                  unavailableClassName="hover:bg-white/6"
                >
                  <span aria-hidden="true" className="before:content-['Sc']" />
                </OptionalLink>
                <OptionalLink
                  href={SOCIAL_LINKS.googleScholar}
                  label="Google Scholar"
                  showTooltip
                  className={ICON_LINK_CLASS}
                  unavailableClassName="hover:bg-white/6"
                >
                  <img src={scholarIcon} alt="" />
                </OptionalLink>
              </div>
            </div>
          </div>

          <div className="hidden grid-cols-2 gap-x-16 gap-y-10 min-[800px]:grid min-[1400px]:flex min-[1400px]:gap-16">
            {linkGroups.map((group) => (
              <nav
                key={group.id}
                aria-labelledby={`footer-heading-${group.id}`}
                className="flex flex-col gap-4 whitespace-nowrap"
              >
                <h2 id={`footer-heading-${group.id}`} className={LABEL_CLASS}>
                  {group.label}
                </h2>
                <ul className="flex flex-col gap-1.5">
                  <GroupLinks group={group} />
                </ul>
              </nav>
            ))}
            <div className="flex flex-col gap-4">
              <h2 className={LABEL_CLASS}>{t.contact}</h2>
              <ul className="flex flex-col gap-1.5">
                <ContactLinks />
              </ul>
            </div>
          </div>

          <div className="min-[800px]:hidden">
            {linkGroups.map((group) => (
              <AccordionSection
                key={group.id}
                id={group.id}
                title={group.label}
                isOpen={openSection === group.id}
                onToggle={() => toggleSection(group.id)}
              >
                <GroupLinks group={group} />
              </AccordionSection>
            ))}
            <AccordionSection
              id={CONTACT_SECTION_ID}
              title={t.contact}
              isOpen={openSection === CONTACT_SECTION_ID}
              onToggle={() => toggleSection(CONTACT_SECTION_ID)}
              isLast
            >
              <ContactLinks />
            </AccordionSection>
          </div>
        </div>

        <div className="h-px w-full bg-white/8" />

        <div className="flex flex-col gap-2.5 text-[13px] leading-[18px] text-viratec-subtle min-[800px]:flex-row min-[800px]:items-center min-[800px]:justify-between">
          <p>{t.copyright}</p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-1">
            {legalLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="inline-flex min-h-6 items-center rounded-sm py-1 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-viratec-lime"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <AlternateLanguageLink />
            <li className="hidden pointer-fine:list-item">
              <button
                type="button"
                aria-keyshortcuts={HOTKEYS.help.aria}
                onClick={() => openShortcutsHelp(true)}
                className="inline-flex min-h-6 cursor-pointer items-center rounded-sm py-1 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-viratec-lime"
              >
                {t.keyboardShortcuts}
              </button>
            </li>
          </ul>
        </div>

        <p
          aria-hidden="true"
          className="atlas-wordmark -mb-[0.32em] text-center font-display text-[calc((100vw-40px)/3.6)] leading-[0.8] font-medium tracking-[-0.06em] min-[800px]:text-[calc((100vw-170px)/3.6)] min-[1440px]:text-[352px]"
        >
          VIRaTeC
        </p>
      </div>
    </footer>
  );
}
