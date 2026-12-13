import type {
  ChoiceStep,
  ClaimStep,
  ClozeStep,
  LabStep,
  LearningStopContent,
  LessonStep,
  MatchStep,
  NumericStep,
  OrderStep,
  SortStep,
  WriteStep,
} from '@viratec/contracts';

export type KeyedStep =
  | LessonStep
  | LabStep
  | (ChoiceStep & { answer: number; note: string })
  | (NumericStep & { answer: number; note: string })
  | (Omit<SortStep, 'cards'> & { cards: (string | number)[][]; note: string })
  | (Omit<MatchStep, 'left' | 'right'> & { pairs: string[][]; note: string })
  | (OrderStep & { note: string })
  | (Omit<ClozeStep, 'gaps' | 'options'> & { answers: string[]; extra: string[]; note: string })
  | (WriteStep & { model: string })
  | (ClaimStep & { answer: number[] });

export interface KeyedStop extends Omit<LearningStopContent, 'steps'> {
  steps: KeyedStep[];
}
