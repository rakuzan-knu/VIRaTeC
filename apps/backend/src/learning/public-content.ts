import type { LearningStepContent, LearningStopContent } from '@viratec/contracts';
import type { KeyedStep, KeyedStop } from './content/types';

const sorted = (items: string[]) => [...items].sort((a, b) => a.localeCompare(b, 'en'));

export const publicCards = (cards: (string | number)[][]) =>
  sorted(cards.map(([text]) => String(text)));

export function publicStep(step: KeyedStep): LearningStepContent {
  const { id, prompt, visuals, guide } = step;
  const base = { id, prompt, visuals, guide };
  switch (step.kind) {
    case 'choice':
      return { ...base, kind: step.kind, options: sorted(step.options) };
    case 'numeric':
      return { ...base, kind: step.kind, unit: step.unit };
    case 'sort':
      return { ...base, kind: step.kind, buckets: step.buckets, cards: publicCards(step.cards) };
    case 'match':
      return {
        ...base,
        kind: step.kind,
        left: step.pairs.map(([left]) => left ?? ''),
        right: sorted(step.pairs.map(([, right]) => right ?? '')),
      };
    case 'order':
      return { ...base, kind: step.kind, pieces: sorted(step.pieces) };
    case 'cloze':
      return {
        ...base,
        kind: step.kind,
        text: step.text,
        gaps: step.answers.length,
        options: sorted([...step.answers, ...step.extra]),
      };
    case 'write': {
      const { min, max, names, pattern, figures, placeholder } = step;
      return { ...base, kind: step.kind, min, max, names, pattern, figures, placeholder };
    }
    case 'claim':
      return { ...base, kind: step.kind, claim: step.claim, fields: step.fields };
    default:
      return step;
  }
}

export const publicStop = (stop: KeyedStop): LearningStopContent => ({
  ...stop,
  steps: stop.steps.map(publicStep),
});
