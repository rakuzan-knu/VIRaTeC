import type { LearningCheckpoint, LearningState } from '@viratec/contracts';
import { LEARNING_UNITS } from '../config/catalog';
import type { LearningUnit } from '../model/types';

export type UnitStatus = 'progress' | 'fresh' | 'done';

export interface UnitProgress {
  index: number;
  unit: LearningUnit;
  stars: number[];
  xp: number;
  total: number;
  passed: number;
  next: number;
  unlocked: number;
  status: UnitStatus;
  minutesLeft: number;
  checkpoint: LearningCheckpoint | null;
}

export const EMPTY_STATE: LearningState = {
  stops: [],
  checkpoints: [],
  mistakes: [],
  days: [],
  lastUnit: null,
};

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export function unitProgress(state: LearningState, index: number): UnitProgress {
  const unit = LEARNING_UNITS[index] as LearningUnit;
  const results = state.stops.filter((item) => item.unit === index);
  const stars = unit.stops.map((_, stop) => results.find((item) => item.stop === stop)?.stars ?? 0);
  const checkpoint = state.checkpoints.find((item) => item.unit === index) ?? null;
  const total = unit.stops.length;
  const passed = stars.filter(Boolean).length;
  const open = stars.indexOf(0);
  const done = passed >= total && !checkpoint;
  return {
    index,
    unit,
    stars,
    xp: sum(results.map((item) => item.xp)),
    total,
    passed,
    next: checkpoint?.stop ?? (open < 0 ? 0 : open),
    unlocked: open < 0 ? total - 1 : open,
    status: done ? 'done' : passed || checkpoint ? 'progress' : 'fresh',
    minutesLeft: sum(unit.stops.map((stop, k) => (stars[k] ? 0 : stop.minutes))),
    checkpoint,
  };
}

export const allUnitProgress = (state: LearningState) =>
  LEARNING_UNITS.map((_, index) => unitProgress(state, index));

export const LEVELS = [0, 200, 600, 1200, 2000] as const;

export function levelOf(xp: number) {
  const index = LEVELS.reduce<number>((found, need, i) => (xp >= need ? i : found), 0);
  const floor = LEVELS[index] ?? 0;
  const above = LEVELS[index + 1] ?? null;
  return { index, above, share: above ? (xp - floor) / (above - floor) : 1 };
}

export const localDay = (date = new Date()) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');

export function dayStreak(days: string[], today = new Date()) {
  const known = new Set(days);
  const cursor = new Date(today);
  if (!known.has(localDay(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (known.has(localDay(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
