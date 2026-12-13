import type { LearningResponse, LearningTry, LearningVerdict } from '@viratec/contracts';

export interface StepAnswer {
  response: LearningResponse;
  onVerdict?: (verdict: LearningVerdict) => void;
}

export interface StepProps<T> {
  step: T;
  locked: boolean;
  onAnswer: (answer: StepAnswer | null) => void;
}

export interface TriedStepProps<T> extends StepProps<T> {
  slips: number;
  onTry: (response: LearningResponse) => Promise<LearningTry | null>;
}
