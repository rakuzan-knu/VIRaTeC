import { useLocalized, type Localized } from '@/shared/i18n';

const EN = {
  title: 'Certificate',
  rule: (stops: number, stars: number) =>
    `Complete all ${stops} stops with an average of at least ${stars} stars.`,
  progress: (done: number, total: number, average: string) =>
    `${done} of ${total} stops · average ${average} stars`,
  waiting: 'You have met the conditions. An administrator will confirm the certificate.',
  ready: 'Your certificate is ready. Anyone with the link can check it.',
  revoked: 'Your certificate was revoked.',
  open: 'Open certificate',
};

const UK: typeof EN = {
  title: 'Сертифікат',
  rule: (stops, stars) =>
    `Пройдіть усі ${stops} зупинок із середнім результатом щонайменше ${stars} зірки.`,
  progress: (done, total, average) => `${done} з ${total} зупинок · у середньому ${average} зірки`,
  waiting: 'Умови виконано. Сертифікат підтвердить адміністратор.',
  ready: 'Ваш сертифікат готовий. Його може перевірити будь-хто за посиланням.',
  revoked: 'Ваш сертифікат відкликано.',
  open: 'Відкрити сертифікат',
};

const MESSAGES: Localized<typeof EN> = { en: EN, uk: UK };

export const useAccountCertificateMessages = () => useLocalized(MESSAGES);
