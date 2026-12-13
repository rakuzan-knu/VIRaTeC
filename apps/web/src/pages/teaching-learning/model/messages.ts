import { useLocalized, type Localized } from '@/shared/i18n';

const EN = {
  documentTitle: 'Teaching & Learning',
  documentDescription:
    'VIRaTeC Digital Learning Lab: interactive textbooks, trainers and student-created digital resources.',
  home: 'Home',
  title: 'Teaching &',
  accent: 'Learning.',
  description:
    'Where research at VIRaTeC turns into teaching: resources you can work through, not just read.',
  lab: 'VIRaTeC Digital Learning Lab',
  strands: 'Interactive Learning Resources · Research-Based Learning · AI-Enhanced Education',
  textbooks: 'Interactive Textbooks & Trainers',
  textbookText:
    'A self-study trainer in academic English for data: read a chart, question it, explain it and defend a decision.',
  authors: 'Authors',
  edition: (year: number) => `${year} edition`,
  launch: 'Launch Interactive Trainer',
  download: 'Download textbook',
  file: (pages: number, size: number) => `PDF · ${pages} pages · ${size} MB`,
  signIn: 'Solving tasks in the trainer needs a free account: that is how progress is saved.',
  students: 'Student-Created Digital Resources',
  studentTitle: 'This website',
  studentText:
    'Praxis in action: a student team at Taras Shevchenko National University of Kyiv designed and built the VIRaTeC platform, from public pages and accounts to events, an admin panel and the learning lab itself.',
  studentLink: 'Meet the people',
  linkedin: 'LinkedIn profiles',
  names: { mihal: 'Mihal Ag', mykola: 'Mykola Ag', illia: 'Illia Podorozhnyi' },
  ai: 'AI-Enhanced Learning',
  aiText: 'Learning materials that use artificial intelligence.',
  soon: 'Coming soon',
};

const UK: typeof EN = {
  documentTitle: 'Викладання та навчання',
  documentDescription:
    'VIRaTeC Digital Learning Lab: інтерактивні посібники, тренажери й цифрові продукти студентів.',
  home: 'Головна',
  title: 'Викладання та',
  accent: 'навчання.',
  description:
    'Тут дослідження VIRaTeC стають навчанням: ресурси, з якими можна працювати, а не лише читати.',
  lab: 'VIRaTeC Digital Learning Lab',
  strands: 'Інтерактивні ресурси · Навчання через дослідження · Освіта з підтримкою ШІ',
  textbooks: 'Інтерактивні посібники та тренажери',
  textbookText:
    'Тренажер для самостійної роботи з академічної англійської для даних: прочитати графік, поставити до нього запитання, пояснити й захистити рішення.',
  authors: 'Авторки',
  edition: (year) => `Видання ${year} року`,
  launch: 'Запустити інтерактивний тренажер',
  download: 'Завантажити посібник',
  file: (pages, size) => `PDF · ${pages} сторінок · ${String(size).replace('.', ',')} МБ`,
  signIn: 'Щоб виконувати завдання, потрібен безкоштовний акаунт: так зберігається прогрес.',
  students: 'Цифрові продукти студентів',
  studentTitle: 'Цей сайт',
  studentText:
    'Praxis in action: студентська команда Київського національного університету імені Тараса Шевченка спроєктувала й розробила платформу VIRaTeC — від публічних сторінок і акаунтів до подій, адмін-панелі та самої навчальної лабораторії.',
  studentLink: 'Познайомитися з людьми',
  linkedin: 'Профілі в LinkedIn',
  names: { mihal: 'Міхал Аг', mykola: 'Микола Аг', illia: 'Ілля Подорожній' },
  ai: 'Навчання з ШІ',
  aiText: 'Навчальні матеріали з використанням штучного інтелекту.',
  soon: 'Незабаром',
};

const MESSAGES: Localized<typeof EN> = { en: EN, uk: UK };

export const useTeachingMessages = () => useLocalized(MESSAGES);
