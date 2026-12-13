import type { LearningStopContent } from '@viratec/contracts';

export type {
  BarsOptions,
  ChartGroup,
  ChoiceStep,
  ClaimStep,
  ClozeStep,
  LabStep,
  LearningStepContent,
  LearningStopContent,
  LearningVisual,
  LessonStep,
  LineSeries,
  MapMeasure,
  MatchStep,
  NumericStep,
  OrderStep,
  ScatterPoint,
  SortStep,
  StepGuide,
  TileItem,
  WriteStep,
} from '@viratec/contracts';

export interface LearningStop extends Omit<LearningStopContent, 'steps'> {
  questions: number;
  minutes: number;
}

export interface LearningUnit {
  title: string;
  blurb: string;
  realm: string;
  pitch: string;
  stops: LearningStop[];
}
