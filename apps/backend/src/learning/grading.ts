import {
  countWords,
  LEARNING_SCANNER_ROWS,
  LEARNING_SERVICES,
  LEARNING_SLIPS_ALLOWED,
  writingRules,
  type LearningResponse,
  type LearningTry,
  type LearningVerdict,
} from '@viratec/contracts';
import { CLAIM_TRUTHS } from './claims';
import type { KeyedStep } from './content/types';
import { publicCards } from './public-content';

const NUMERIC_TOLERANCE = 0.051;
const WRITE_MIN_WORDS = 30;
const WRITE_PASS = 6;
const TWIN_ID = 'R2026-03';
const NEEDED_REPAIRS = [true, true, false, true, true, true, false];

const BASELINE_NOTE =
  'Bar length encodes the value, so a bar axis must start at zero. The counts never changed, only the impression.';
const SCANNER_NOTE =
  'Ten valid records remain. Totals: 430 tickets in 2025, 552 in 2026. Never invent a value to make a chart look complete.';
const SPEAK_NOTE =
  'Listen once more: a useful first sentence, two figures, one limit, one next step.';

const withSlips = (ok: boolean, slips: number, note: string): LearningVerdict =>
  slips > LEARNING_SLIPS_ALLOWED
    ? {
        ok: false,
        note: `All found, but with ${slips} wrong tries — only ${LEARNING_SLIPS_ALLOWED} are allowed.`,
      }
    : { ok, note };

function forge([x, y, by]: string[]): LearningVerdict {
  if (x === 'Service' && y === 'Ticket_count' && by === 'Year') {
    return {
      ok: true,
      note: 'Grouped bars, zero baseline, one colour per year: a fair two-year comparison.',
    };
  }
  const note =
    x !== 'Service'
      ? 'The question is about services.'
      : y !== 'Ticket_count'
        ? 'Demand is measured by Ticket_count.'
        : 'Change needs two years side by side.';
  return { ok: false, note };
}

function predict(guesses: number[]): LearningVerdict {
  const error = LEARNING_SERVICES.reduce(
    (sum, s, i) => sum + Math.abs((guesses[i] ?? 0) - s.y26) / s.y26,
    0,
  );
  const accuracy = Math.max(0, Math.round(100 - (error / LEARNING_SERVICES.length) * 100));
  return {
    ok: true,
    note: `Your intuition: ${accuracy}% accurate. All five services grew, but by very different amounts.`,
  };
}

function foundBoth(rows: number[]) {
  const picked = [...new Set(rows)].map((index) => LEARNING_SCANNER_ROWS[index]);
  return (
    picked.length === 2 &&
    picked.some((row) => row?.count === '—') &&
    picked.some((row) => row?.id === TWIN_ID)
  );
}

export function gradeStep(
  step: KeyedStep,
  response: LearningResponse,
  slips: number,
): LearningVerdict {
  const items = response.items ?? [];
  const numbers = response.numbers ?? [];
  switch (step.kind) {
    case 'lesson':
      return { ok: true, note: '' };
    case 'choice':
      return { ok: items[0] === step.options[step.answer], note: step.note };
    case 'numeric':
      return {
        ok:
          response.value !== undefined &&
          Math.abs(response.value - step.answer) < NUMERIC_TOLERANCE,
        note: step.note,
      };
    case 'sort': {
      const wanted = new Map(step.cards.map(([text, box]) => [String(text), Number(box)]));
      const wrong = publicCards(step.cards).filter((text, i) => wanted.get(text) !== numbers[i]);
      const fixes = wrong
        .map((text) => `“${text}” belongs to ${step.buckets[wanted.get(text) ?? 0]}.`)
        .join(' ');
      return { ok: !wrong.length, note: wrong.length ? `${fixes} ${step.note}` : step.note };
    }
    case 'match': {
      const given = new Map(response.pairs);
      const all = step.pairs.every(([left, right]) => given.get(left ?? '') === right);
      return withSlips(all, slips, step.note);
    }
    case 'order': {
      const expected = step.pieces.join(' ');
      return { ok: items.join(' ') === expected, note: `${step.note} Answer: ${expected}` };
    }
    case 'cloze': {
      const bad = step.answers.filter((answer, i) => items[i] !== answer).length;
      const fix = `${bad} gap(s) wrong. Correct order: ${step.answers.join(' · ')}.`;
      return { ok: !bad, note: bad ? fix : step.note, reveal: step.answers };
    }
    case 'write': {
      const text = response.text ?? '';
      const passed = writingRules(step).filter((rule) => rule.passes(text)).length;
      const ok = countWords(text) >= WRITE_MIN_WORDS && passed >= WRITE_PASS;
      const tail = ok ? 'The director can act on this.' : 'Fix the grey items and send again.';
      return { ok, note: `${passed} of 7 checks passed. ${tail}` };
    }
    case 'claim': {
      const ok = CLAIM_TRUTHS[step.claim]?.(numbers) ?? false;
      return {
        ok,
        note: ok
          ? 'True to data: the bars back every word.'
          : 'The bars disagree. Check the highlighted values.',
      };
    }
    case 'scanner':
      return withSlips(foundBoth(numbers), slips, SCANNER_NOTE);
    case 'forge':
      return forge(items);
    case 'baseline':
      return { ok: response.value === 0, note: BASELINE_NOTE };
    case 'repair': {
      const ok = NEEDED_REPAIRS.every((needed, i) => numbers.includes(i) === needed);
      return {
        ok,
        note: ok
          ? 'Zero baseline, clear headline, full names, unit and period. Still unsolved: the chart cannot explain why.'
          : 'Needed: zero baseline, finding headline, full names, unit, year. No 3D and no TOTAL bar.',
      };
    }
    case 'predict':
      return predict(numbers);
    case 'speak':
      return { ok: true, note: SPEAK_NOTE };
  }
}

export function tryStep(step: KeyedStep, response: LearningResponse): LearningTry | null {
  if (step.kind === 'match') {
    const [left, right] = response.pairs?.[0] ?? [];
    return { correct: step.pairs.some(([a, b]) => a === left && b === right) };
  }
  if (step.kind !== 'scanner') return null;
  const row = LEARNING_SCANNER_ROWS[response.choice ?? -1];
  if (row?.count === '—') return { correct: true, kind: 'missing' };
  const seen = (response.numbers ?? []).some((i) => LEARNING_SCANNER_ROWS[i]?.id === TWIN_ID);
  return row?.id === TWIN_ID && !seen ? { correct: true, kind: 'twin' } : { correct: false };
}
