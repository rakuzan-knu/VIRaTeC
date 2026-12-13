import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  LearningCheckpoint,
  LearningState,
  LearningStopResult,
  LearningText,
} from '@viratec/contracts';
import {
  answerStepRequest,
  clearCheckpointRequest,
  fetchLearningState,
  fetchLearningTexts,
  practiseRequest,
  resetUnitRequest,
  saveTextRequest,
  tryStepRequest,
  type AnswerInput,
  type PracticeInput,
  type SaveTextInput,
} from '../api/learningApi';

export const learningKeys = {
  all: ['learning'] as const,
  state: (userId: string | null) => [...learningKeys.all, 'state', userId] as const,
  texts: (userId: string | null) => [...learningKeys.all, 'texts', userId] as const,
};

export function useLearningState(userId: string | null) {
  return useQuery({
    queryKey: learningKeys.state(userId),
    queryFn: fetchLearningState,
    enabled: userId !== null,
    staleTime: 60_000,
  });
}

export function useLearningTexts(userId: string | null) {
  return useQuery({
    queryKey: learningKeys.texts(userId),
    queryFn: fetchLearningTexts,
    enabled: userId !== null,
    staleTime: 60_000,
  });
}

const sameStop = (a: { unit: number; stop: number }, b: { unit: number; stop: number }) =>
  a.unit === b.unit && a.stop === b.stop;

const withCheckpoint = (state: LearningState, checkpoint: LearningCheckpoint): LearningState => ({
  ...state,
  lastUnit: checkpoint.unit,
  checkpoints: [...state.checkpoints.filter((item) => item.unit !== checkpoint.unit), checkpoint],
});

const withStop = (state: LearningState, result: LearningStopResult, day: string): LearningState => {
  const before = state.stops.find((item) => sameStop(item, result));
  const best = {
    unit: result.unit,
    stop: result.stop,
    stars: Math.max(before?.stars ?? 0, result.stars),
    xp: Math.max(before?.xp ?? 0, result.xp),
  };
  return {
    ...state,
    lastUnit: result.unit,
    stops: [...state.stops.filter((item) => !sameStop(item, result)), best],
    checkpoints: state.checkpoints.filter((item) => !sameStop(item, result)),
    days: state.days.includes(day) ? state.days : [day, ...state.days],
  };
};

interface Answered {
  stepId: string;
  unit: number;
  stop: number;
  correct: boolean;
  retry: boolean;
}

const withAnswer = (state: LearningState, answer: Answered): LearningState => {
  if (answer.correct && answer.retry) return state;
  const rest = state.mistakes.filter((item) => item.stepId !== answer.stepId);
  const { stepId, unit, stop } = answer;
  return { ...state, mistakes: answer.correct ? rest : [...rest, { stepId, unit, stop }] };
};

export function useLearningMutations(userId: string | null) {
  const client = useQueryClient();
  const stateKey = learningKeys.state(userId);
  const textsKey = learningKeys.texts(userId);
  const patch = (next: (state: LearningState) => LearningState) =>
    client.setQueryData<LearningState>(stateKey, (state) => state && next(state));
  const shared = { scope: { id: 'learning' }, retry: 3 };

  const forget = useMutation({
    ...shared,
    mutationFn: clearCheckpointRequest,
    onMutate: (unit: number) => {
      patch((state) => ({
        ...state,
        checkpoints: state.checkpoints.filter((item) => item.unit !== unit),
      }));
    },
  });
  const answer = useMutation({
    scope: shared.scope,
    mutationFn: (input: AnswerInput & { retry: boolean; lesson: boolean }) => {
      const { unit, stop, stepId, response, day } = input;
      return answerStepRequest({ unit, stop, stepId, response, day });
    },
    onSuccess: ({ verdict, run, result }, input) => {
      const { stepId, unit, stop, retry, lesson, day } = input;
      patch((state) => {
        const counted = lesson
          ? state
          : withAnswer(state, { stepId, unit, stop, retry, correct: verdict.ok });
        if (run) return withCheckpoint(counted, { unit, stop, data: run });
        if (!result) return counted;
        return withStop(counted, { unit, stop, stars: result.stars, xp: result.xp }, day);
      });
    },
  });
  const practise = useMutation({
    scope: shared.scope,
    mutationFn: practiseRequest,
    onSuccess: (verdict, { stepId, unit, stop, retry }: PracticeInput) => {
      patch((state) => withAnswer(state, { stepId, unit, stop, retry, correct: verdict.ok }));
    },
  });
  const tries = useMutation({
    scope: shared.scope,
    mutationFn: tryStepRequest,
    onSuccess: (outcome) => {
      if (!outcome.correct) void client.invalidateQueries({ queryKey: stateKey });
    },
  });
  const text = useMutation({
    ...shared,
    mutationFn: saveTextRequest,
    onMutate: (input: SaveTextInput) => {
      client.setQueryData<LearningText[]>(textsKey, (texts) => {
        if (!texts) return texts;
        const rest = texts.filter((item) => item.stepId !== input.stepId);
        return input.body.trim()
          ? [...rest, { ...input, updatedAt: new Date().toISOString() }]
          : rest;
      });
    },
  });
  const reset = useMutation({
    scope: shared.scope,
    mutationFn: resetUnitRequest,
    onSuccess: () => client.invalidateQueries({ queryKey: learningKeys.all }),
  });

  return {
    answerStep: answer.mutate,
    practiseStep: practise.mutate,
    tryStep: tries.mutateAsync,
    checking: answer.isPending || practise.isPending,
    error: answer.error ?? practise.error ?? tries.error,
    clearCheckpoint: forget.mutate,
    saveText: text.mutate,
    resetUnit: reset,
    failed: forget.isError || text.isError,
    refresh: () => client.invalidateQueries({ queryKey: learningKeys.all }),
  };
}
