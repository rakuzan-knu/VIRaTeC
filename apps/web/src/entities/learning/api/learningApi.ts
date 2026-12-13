import type {
  LearningAnswerOutcome,
  LearningResponse,
  LearningState,
  LearningText,
  LearningTry,
  LearningVerdict,
} from '@viratec/contracts';
import { api } from '@/shared/api/apiClient';

const ROOT = '/users/me/learning';

export interface AnswerInput {
  unit: number;
  stop: number;
  stepId: string;
  response: LearningResponse;
  day: string;
}

export interface TryInput {
  unit: number;
  stop: number | null;
  stepId: string;
  response: LearningResponse;
}

export interface PracticeInput {
  unit: number;
  stop: number;
  stepId: string;
  response: LearningResponse;
  retry: boolean;
}

export interface SaveTextInput {
  stepId: string;
  unit: number;
  body: string;
}

export const fetchLearningState = () => api.get<LearningState>(ROOT);

export const fetchLearningTexts = () => api.get<LearningText[]>(`${ROOT}/texts`);

export const clearCheckpointRequest = (unit: number) =>
  api.delete<void>(`${ROOT}/units/${unit}/checkpoint`);

export const answerStepRequest = ({ unit, stop, ...body }: AnswerInput) =>
  api.post<LearningAnswerOutcome>(`${ROOT}/units/${unit}/stops/${stop}/answers`, body);

export const tryStepRequest = ({ unit, stop, ...body }: TryInput) =>
  api.post<LearningTry>(
    stop === null ? `${ROOT}/practice/tries` : `${ROOT}/units/${unit}/stops/${stop}/tries`,
    body,
  );

export const practiseRequest = ({ stepId, response, retry }: PracticeInput) =>
  api.post<LearningVerdict>(`${ROOT}/practice/answers`, { stepId, response, retry });

export const saveTextRequest = (body: SaveTextInput) => api.put<void>(`${ROOT}/texts`, body);

export const resetUnitRequest = (unit: number) => api.delete<void>(`${ROOT}/units/${unit}`);
