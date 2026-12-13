import { useLocalized, type Localized } from '@/shared/i18n';

const EN = {
  title: 'Certificates',
  hint: 'Learners who completed the whole course. A certificate appears after you confirm it.',
  learner: 'Learner',
  stars: 'Average stars',
  status: 'Certificate',
  action: 'Action',
  empty: 'Nobody has completed the course yet.',
  failed: 'We couldn’t load the certificates.',
  actionFailed: 'The change was not saved. Try again.',
  waiting: 'Waiting for confirmation',
  issued: 'Issued',
  revoked: 'Revoked',
  notEarned: 'Course not completed',
  issue: 'Issue',
  revoke: 'Revoke',
  confirm: 'Confirm revoke',
  open: 'View',
};

const UK: typeof EN = {
  title: 'Сертифікати',
  hint: 'Ті, хто пройшов увесь курс. Сертифікат з’являється після вашого підтвердження.',
  learner: 'Студент',
  stars: 'Середня кількість зірок',
  status: 'Сертифікат',
  action: 'Дія',
  empty: 'Курс іще ніхто не завершив.',
  failed: 'Не вдалося завантажити сертифікати.',
  actionFailed: 'Зміну не збережено. Спробуйте ще раз.',
  waiting: 'Очікує підтвердження',
  issued: 'Виданий',
  revoked: 'Відкликаний',
  notEarned: 'Курс не завершено',
  issue: 'Видати',
  revoke: 'Відкликати',
  confirm: 'Підтвердити відкликання',
  open: 'Переглянути',
};

const MESSAGES: Localized<typeof EN> = { en: EN, uk: UK };

export const useAdminCertificateMessages = () => useLocalized(MESSAGES);
