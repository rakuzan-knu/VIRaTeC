import { useLocalized, type Localized } from '@/shared/i18n';

const EN = {
  back: 'All units',
  unit: (index: number) => `Unit ${index}`,
  soundOn: 'Turn sound on',
  soundOff: 'Turn sound off',
  reset: 'Reset unit',
  resetTitle: (index: number) => `Reset unit ${index}?`,
  resetText:
    'Stars, XP, saved texts and mistakes for this unit will be erased. This cannot be undone.',
  resetConfirm: 'Erase progress',
  cancel: 'Cancel',
  mapLabel: (index: number) => `Unit ${index} map. Use the stop list to move.`,
  stops: 'Stops',
  stopName: (index: number, title: string, locked: boolean) =>
    `Stop ${index}: ${title}${locked ? ' (locked)' : ''}`,
  stopOf: (index: number, total: number, step: string) => `Stop ${index} of ${total} · ${step}`,
  meta: (challenges: number, minutes: number) =>
    `${challenges} ${challenges === 1 ? 'challenge' : 'challenges'} · about ${minutes} min`,
  stars: (count: number) => `${count} of 3 stars`,
  start: 'Start mission',
  resume: 'Resume mission',
  again: 'Play again',
  signIn: 'Sign in to play',
  practice: 'Mistake practice',
  noWebgl:
    '3D (WebGL) is unavailable in this browser. You can still play every stop from the list. To see the world, turn on graphics acceleration in your browser settings.',
  loading: 'Building the world…',
  failed: 'We couldn’t load this unit.',
  retry: 'Try again',
  notSaved: 'Not saved yet. Check the connection.',
  complete: (index: number) => `Unit ${index} complete`,
  speaks: 'Your data speaks',
  total: (xp: number, stars: number) => `${xp} XP · ${stars} stars`,
  myTexts: 'My texts',
  toMap: 'Back to the map',
};

const UK: typeof EN = {
  back: 'Усі юніти',
  unit: (index) => `Юніт ${index}`,
  soundOn: 'Увімкнути звук',
  soundOff: 'Вимкнути звук',
  reset: 'Скинути юніт',
  resetTitle: (index) => `Скинути юніт ${index}?`,
  resetText: 'Зірки, XP, збережені тексти й помилки цього юніта буде стерто. Це незворотно.',
  resetConfirm: 'Стерти прогрес',
  cancel: 'Скасувати',
  mapLabel: (index) => `Карта юніта ${index}. Пересувайтеся списком зупинок.`,
  stops: 'Зупинки',
  stopName: (index, title, locked) => `Зупинка ${index}: ${title}${locked ? ' (закрита)' : ''}`,
  stopOf: (index, total, step) => `Зупинка ${index} з ${total} · ${step}`,
  meta: (challenges, minutes) => `Завдань: ${challenges} · близько ${minutes} хв`,
  stars: (count) => `${count} з 3 зірок`,
  start: 'Почати місію',
  resume: 'Продовжити місію',
  again: 'Пройти ще раз',
  signIn: 'Увійти, щоб грати',
  practice: 'Робота над помилками',
  noWebgl:
    '3D (WebGL) недоступне в цьому браузері. Усі зупинки все одно можна пройти зі списку. Щоб побачити світ, увімкніть апаратне прискорення в налаштуваннях браузера.',
  loading: 'Будуємо світ…',
  failed: 'Не вдалося завантажити юніт.',
  retry: 'Спробувати ще раз',
  notSaved: 'Ще не збережено. Перевірте з’єднання.',
  complete: (index) => `Юніт ${index} завершено`,
  speaks: 'Ваші дані заговорили',
  total: (xp, stars) => `${xp} XP · зірок: ${stars}`,
  myTexts: 'Мої тексти',
  toMap: 'Назад до карти',
};

const MESSAGES: Localized<typeof EN> = { en: EN, uk: UK };

export const useWorldMessages = () => useLocalized(MESSAGES);
