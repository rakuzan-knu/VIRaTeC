import type { LearningStepContent } from '@/entities/learning';
import type { StepAnswer, TriedStepProps } from '../model/types';
import { BaselineBody } from './steps/BaselineBody';
import { ChoiceBody } from './steps/ChoiceBody';
import { ClaimBody } from './steps/ClaimBody';
import { ClozeBody } from './steps/ClozeBody';
import { ForgeBody } from './steps/ForgeBody';
import { LessonBody } from './steps/LessonBody';
import { MatchBody } from './steps/MatchBody';
import { NumericBody } from './steps/NumericBody';
import { OrderBody } from './steps/OrderBody';
import { PredictBody } from './steps/PredictBody';
import { RepairBody } from './steps/RepairBody';
import { ScannerBody } from './steps/ScannerBody';
import { SortBody } from './steps/SortBody';
import { SpeakBody } from './steps/SpeakBody';
import { WriteBody } from './steps/WriteBody';

interface StepViewProps {
  slips: number;
  reveal?: string[];
  onTry: TriedStepProps<LearningStepContent>['onTry'];
  step: LearningStepContent;
  locked: boolean;
  onAnswer: (answer: StepAnswer | null) => void;
  savedText: string;
  onText: (body: string) => void;
}

export function StepView({
  step,
  locked,
  onAnswer,
  savedText,
  onText,
  slips,
  reveal,
  onTry,
}: StepViewProps) {
  const shared = { locked, onAnswer };
  const tried = { ...shared, slips, onTry };
  switch (step.kind) {
    case 'lesson':
      return <LessonBody step={step} {...shared} />;
    case 'choice':
      return <ChoiceBody step={step} {...shared} />;
    case 'numeric':
      return <NumericBody step={step} {...shared} />;
    case 'sort':
      return <SortBody step={step} {...shared} />;
    case 'match':
      return <MatchBody step={step} {...tried} />;
    case 'order':
      return <OrderBody step={step} {...shared} />;
    case 'cloze':
      return <ClozeBody step={step} {...shared} reveal={reveal} />;
    case 'write':
      return <WriteBody step={step} {...shared} initial={savedText} onDraft={onText} />;
    case 'claim':
      return <ClaimBody step={step} {...shared} onSentence={onText} />;
    case 'speak':
      return <SpeakBody step={step} {...shared} />;
    case 'scanner':
      return <ScannerBody step={step} {...tried} />;
    case 'forge':
      return <ForgeBody step={step} {...shared} />;
    case 'baseline':
      return <BaselineBody step={step} {...shared} />;
    case 'repair':
      return <RepairBody step={step} {...shared} />;
    case 'predict':
      return <PredictBody step={step} {...shared} />;
  }
}
