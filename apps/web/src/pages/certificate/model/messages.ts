import { useLocalized, type Localized } from '@/shared/i18n';

const EN = {
  documentTitle: 'Certificate',
  eyebrow: 'Certificate of completion',
  awarded: 'This confirms that',
  course: 'completed the whole Digital Learning Lab course “Data Speaks”.',
  issued: 'Issued',
  code: 'Certificate code',
  valid: 'Valid certificate',
  revoked: 'This certificate was revoked and is no longer valid.',
  missing: 'No certificate with this code exists.',
  failed: 'We couldn’t check the certificate. Try again.',
  loading: 'Checking the certificate…',
  print: 'Print or save as PDF',
  copy: 'Copy link',
  copied: 'Link copied',
  home: 'Go to the VIRaTeC website',
  issuer: 'VIRaTeC · Taras Shevchenko National University of Kyiv',
};

const UK: typeof EN = {
  documentTitle: 'Сертифікат',
  eyebrow: 'Сертифікат про проходження',
  awarded: 'Підтверджує, що',
  course: 'пройшов(-ла) повний курс Digital Learning Lab «Data Speaks».',
  issued: 'Видано',
  code: 'Код сертифіката',
  valid: 'Сертифікат дійсний',
  revoked: 'Цей сертифікат відкликано, він більше не дійсний.',
  missing: 'Сертифіката з таким кодом не існує.',
  failed: 'Не вдалося перевірити сертифікат. Спробуйте ще раз.',
  loading: 'Перевіряємо сертифікат…',
  print: 'Надрукувати або зберегти PDF',
  copy: 'Скопіювати посилання',
  copied: 'Посилання скопійовано',
  home: 'Перейти на сайт VIRaTeC',
  issuer: 'VIRaTeC · Київський національний університет імені Тараса Шевченка',
};

const MESSAGES: Localized<typeof EN> = { en: EN, uk: UK };

export const useCertificateMessages = () => useLocalized(MESSAGES);
