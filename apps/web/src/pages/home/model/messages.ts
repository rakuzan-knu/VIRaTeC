import { defineMessages } from '@/shared/i18n';

export const ABOUT_MESSAGES = defineMessages({
  en: { actionTarget: 'about VIRaTeC' },
  uk: { actionTarget: 'про VIRaTeC' },
  de: { actionTarget: 'über VIRaTeC' },
  fr: { actionTarget: 'sur VIRaTeC' },
  ar: { actionTarget: 'عن VIRaTeC' },
});

export const PARTNER_MARQUEE_MESSAGES = defineMessages({
  en: {
    previous: 'Show previous partners',
    next: 'Show next partners',
    pause: 'Pause partner logos animation',
    resume: 'Resume partner logos animation',
    skip: 'Skip partner logos',
  },
  uk: {
    previous: 'Показати попередніх партнерів',
    next: 'Показати наступних партнерів',
    pause: 'Призупинити анімацію логотипів партнерів',
    resume: 'Відновити анімацію логотипів партнерів',
    skip: 'Пропустити логотипи партнерів',
  },
  de: {
    previous: 'Vorherige Partner anzeigen',
    next: 'Nächste Partner anzeigen',
    pause: 'Animation der Partnerlogos anhalten',
    resume: 'Animation der Partnerlogos fortsetzen',
    skip: 'Partnerlogos überspringen',
  },
  fr: {
    previous: 'Afficher les partenaires précédents',
    next: 'Afficher les partenaires suivants',
    pause: 'Mettre en pause l’animation des logos partenaires',
    resume: 'Reprendre l’animation des logos partenaires',
    skip: 'Ignorer les logos partenaires',
  },
  ar: {
    previous: 'عرض الشركاء السابقين',
    next: 'عرض الشركاء التاليين',
    pause: 'إيقاف حركة شعارات الشركاء مؤقتًا',
    resume: 'استئناف حركة شعارات الشركاء',
    skip: 'تخطي شعارات الشركاء',
  },
});

export const HOME_LEARNING_MESSAGES = defineMessages({
  en: {
    eyebrow: 'Digital Learning Lab',
    title: 'Read a chart. Defend your decision.',
    description:
      'Nine interactive units in data literacy and academic English, each in its own world. Your progress is saved to your VIRaTeC account.',
    action: 'Start learning',
    facts: (units: number, stops: number) => `${units} units · ${stops} stops · free`,
    units: 'Learning units',
    unit: (index: number) => `Unit ${index}`,
  },
  uk: {
    eyebrow: 'Digital Learning Lab',
    title: 'Прочитайте графік. Захистіть рішення.',
    description:
      'Дев’ять інтерактивних юнітів з дата-грамотності та академічної англійської, кожен у власному світі. Прогрес зберігається у вашому акаунті VIRaTeC.',
    action: 'Почати навчання',
    facts: (units: number, stops: number) => `Юнітів: ${units} · зупинок: ${stops} · безкоштовно`,
    units: 'Навчальні юніти',
    unit: (index: number) => `Юніт ${index}`,
  },
  de: {
    eyebrow: 'Digital Learning Lab',
    title: 'Diagramme lesen. Entscheidungen begründen.',
    description:
      'Neun interaktive Einheiten zu Datenkompetenz und akademischem Englisch, jede in ihrer eigenen Welt. Ihr Fortschritt wird in Ihrem VIRaTeC-Konto gespeichert.',
    action: 'Jetzt lernen',
    facts: (units: number, stops: number) => `${units} Einheiten · ${stops} Stationen · kostenlos`,
    units: 'Lerneinheiten',
    unit: (index: number) => `Einheit ${index}`,
  },
  fr: {
    eyebrow: 'Digital Learning Lab',
    title: 'Lisez un graphique. Défendez votre décision.',
    description:
      'Neuf unités interactives sur la culture des données et l’anglais académique, chacune dans son propre univers. Votre progression est enregistrée sur votre compte VIRaTeC.',
    action: 'Commencer',
    facts: (units: number, stops: number) => `${units} unités · ${stops} étapes · gratuit`,
    units: 'Unités d’apprentissage',
    unit: (index: number) => `Unité ${index}`,
  },
  ar: {
    eyebrow: 'Digital Learning Lab',
    title: 'اقرأ الرسم البياني ودافع عن قرارك.',
    description:
      'تسع وحدات تفاعلية في محو أمية البيانات والإنجليزية الأكاديمية، لكل منها عالمها الخاص. يُحفظ تقدّمك في حسابك على VIRaTeC.',
    action: 'ابدأ التعلّم',
    facts: (units: number, stops: number) => `${units} وحدات · ${stops} محطة · مجانًا`,
    units: 'وحدات التعلّم',
    unit: (index: number) => `الوحدة ${index}`,
  },
});
