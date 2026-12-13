import { useLocalized, type Localized } from '@/shared/i18n';

const EN = {
  title: 'My texts',
  close: 'Close',
  print: 'Print or save as PDF',
  copy: 'Copy',
  copied: 'Copied',
  remove: 'Delete',
  confirmRemove: 'Delete for good?',
  unit: (index: number, title: string) => `Unit ${index} · ${title}`,
  saved: (count: number) => `${count} saved`,
  story: 'Full data story · 260–300 words',
  storyHint: 'Audience, main finding, two figures, a comparison, one limit, one next step.',
  words: (count: number) => `${count} of 260–300 words`,
  empty: 'Nothing written yet. Texts from the writing tasks appear here.',
  loading: 'Loading your texts…',
  failed: 'We couldn’t load your texts.',
  notSaved: 'Not saved yet. Check the connection.',
  printTitle: 'Digital Learning Lab · My texts',
};

const UK: typeof EN = {
  title: 'Мої тексти',
  close: 'Закрити',
  print: 'Надрукувати або зберегти в PDF',
  copy: 'Копіювати',
  copied: 'Скопійовано',
  remove: 'Видалити',
  confirmRemove: 'Видалити назавжди?',
  unit: (index, title) => `Юніт ${index} · ${title}`,
  saved: (count) => `Збережено: ${count}`,
  story: 'Повна історія про дані · 260–300 слів',
  storyHint: 'Аудиторія, головний висновок, дві цифри, порівняння, обмеження, наступний крок.',
  words: (count) => `${count} з 260–300 слів`,
  empty: 'Ще нічого не написано. Тут з’являться тексти з письмових завдань.',
  loading: 'Завантажуємо ваші тексти…',
  failed: 'Не вдалося завантажити ваші тексти.',
  notSaved: 'Ще не збережено. Перевірте з’єднання.',
  printTitle: 'Digital Learning Lab · Мої тексти',
};

const MESSAGES: Localized<typeof EN> = { en: EN, uk: UK };

export const useTextMessages = () => useLocalized(MESSAGES);
