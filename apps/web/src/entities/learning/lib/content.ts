import { api } from '@/shared/api/apiClient';
import type { LearningStopContent } from '../model/types';

export const loadUnitContent = (index: number) =>
  api.get<LearningStopContent[]>(`/learning/units/${index}`);
