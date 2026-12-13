import { z } from 'zod';
import type { FacultyDivision, StudyLevel } from './enums.js';
import type { LearningVerdict } from './learning-content.js';

export const LEARNING_STOPS = [8, 7, 5, 5, 6, 6, 6, 7, 8] as const;
export const LEARNING_UNIT_COUNT = LEARNING_STOPS.length;
export const LEARNING_TEXT_MAX = 6000;
export const LEARNING_XP_MAX = 1000;
export const LEARNING_RETRIES_MAX = 60;
export const LEARNING_STEP_ID = /^u[0-8]-[a-z0-9-]{1,80}$/;

const counter = z.number().int().min(0).max(100_000);

export const LearningCheckpointSchema = z.object({
  position: counter,
  of: counter,
  right: counter,
  graded: counter,
  streak: counter,
  best: counter,
  xp: counter,
  seconds: counter,
  retries: z.array(counter).max(LEARNING_RETRIES_MAX),
  slips: counter.default(0),
  at: z.number().int().min(0).default(0),
});

export type LearningCheckpointData = z.infer<typeof LearningCheckpointSchema>;

export interface LearningRunResult {
  stars: number;
  xp: number;
  accuracy: number;
  streak: number;
  seconds: number;
}

export interface LearningAnswerOutcome {
  verdict: LearningVerdict;
  run: LearningCheckpointData | null;
  result: LearningRunResult | null;
}

export interface LearningStopResult {
  unit: number;
  stop: number;
  stars: number;
  xp: number;
}

export interface LearningCheckpoint {
  unit: number;
  stop: number;
  data: LearningCheckpointData;
}

export interface LearningMistake {
  stepId: string;
  unit: number;
  stop: number;
}

export interface LearningState {
  stops: LearningStopResult[];
  checkpoints: LearningCheckpoint[];
  mistakes: LearningMistake[];
  days: string[];
  lastUnit: number | null;
}

export interface LearningText {
  stepId: string;
  unit: number;
  body: string;
  updatedAt: string;
}

export interface LearningAnswer {
  stepId: string;
  unit: number;
  stop: number;
  right: number;
  wrong: number;
  open: boolean;
}

export interface AdminLearningRow {
  userId: string;
  name: string;
  email: string;
  stopsDone: number;
  stars: number;
  xp: number;
  openMistakes: number;
  texts: number;
  lastActiveAt: string;
  faculty: FacultyDivision;
  studyLevel: StudyLevel | null;
  studyYear: number | null;
}

export interface AdminLearningFilters {
  search?: string;
  faculty?: FacultyDivision;
  studyLevel?: StudyLevel;
  studyYear?: number;
}

export interface AdminLearningStepStat {
  stepId: string;
  unit: number;
  stop: number;
  learners: number;
  failed: number;
}

export interface AdminLearningMistakes {
  items: AdminLearningStepStat[];
}

export interface AdminLearningReport {
  user: { id: string; name: string; email: string };
  stops: (LearningStopResult & { completedAt: string })[];
  answers: LearningAnswer[];
  texts: LearningText[];
  days: string[];
}

export const LEARNING_STOP_TOTAL = LEARNING_STOPS.reduce<number>((sum, stops) => sum + stops, 0);
export const LEARNING_CERTIFICATE_STARS = 2;
export const LEARNING_CERTIFICATE_CODE = /^[a-f0-9]{24}$/;

export const earnsCertificate = (stopsDone: number, stars: number) =>
  stopsDone >= LEARNING_STOP_TOTAL && stars >= stopsDone * LEARNING_CERTIFICATE_STARS;

export interface LearningCertificate {
  code: string;
  name: string;
  issuedAt: string;
  revokedAt: string | null;
}

export interface MyLearningCertificate {
  stopsDone: number;
  stars: number;
  eligible: boolean;
  certificate: LearningCertificate | null;
}

export interface AdminCertificateRow extends MyLearningCertificate {
  userId: string;
  name: string;
  email: string;
}
