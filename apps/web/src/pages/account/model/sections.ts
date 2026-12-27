import { LEARNING_ENABLED } from '@/shared/config/features';

const ALL_ACCOUNT_SECTIONS = [
  'profile',
  'learning',
  'saved',
  'events',
  'security',
  'privacy',
  'preferences',
  'accounts',
  'danger',
] as const;

export type AccountSection = (typeof ALL_ACCOUNT_SECTIONS)[number];

export const ACCOUNT_SECTIONS: readonly AccountSection[] = LEARNING_ENABLED
  ? ALL_ACCOUNT_SECTIONS
  : ALL_ACCOUNT_SECTIONS.filter((section) => section !== 'learning');

export const isAccountSection = (value: unknown): value is AccountSection =>
  typeof value === 'string' && ACCOUNT_SECTIONS.some((section) => section === value);
