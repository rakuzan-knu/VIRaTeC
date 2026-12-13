import { useState } from 'react';
import { localDay, useLearningMutations, type LearningStepContent } from '@/entities/learning';
import { useUserId } from '@/entities/session';
import { getApiErrorCode } from '@/shared/api/apiClient';
import {
  LEARNING_SLIPS_ALLOWED,
  starsFor,
  xpGain,
  type LearningCheckpointData,
  type LearningResponse,
  type LearningRunResult,
  type LearningVerdict,
} from '@viratec/contracts';
import { learningSound } from '../lib/sound';
import { usePlayMessages } from './messages';
import type { StepAnswer } from './types';

export interface RunQuestion {
  step: LearningStepContent;
  stop: number;
}

export interface StopRunOptions {
  unit: number;
  stop: number | null;
  questions: RunQuestion[];
  resume: LearningCheckpointData | null;
}

interface Run {
  position: number;
  right: number;
  graded: number;
  streak: number;
  best: number;
  xp: number;
  retries: number[];
  slips: number;
  startedAt: number;
  resumed: boolean;
  seconds: number;
  attempt: number;
  result: LearningRunResult | null;
}

const freshRun = (attempt = 0): Run => ({
  position: 0,
  right: 0,
  graded: 0,
  streak: 0,
  best: 0,
  xp: 0,
  retries: [],
  slips: 0,
  startedAt: Date.now(),
  resumed: false,
  seconds: 0,
  attempt,
  result: null,
});

function restoredRun(data: LearningCheckpointData | null, count: number): Run {
  const valid =
    data &&
    (data.position > 0 || data.slips > 0) &&
    data.position < count + data.retries.length &&
    data.retries.every((index) => index < count);
  if (!valid) return freshRun();
  const { position, right, graded, streak, best, xp, retries, slips, seconds } = data;
  return {
    ...freshRun(),
    position,
    right,
    graded,
    streak,
    best,
    xp,
    retries,
    slips,
    startedAt: Date.now() - seconds * 1000,
    resumed: position > 0,
    seconds,
  };
}

export function useStopRun({ unit, stop, questions, resume }: StopRunOptions) {
  const t = usePlayMessages();
  const userId = useUserId();
  const mutations = useLearningMutations(userId);
  const [run, setRun] = useState(() => restoredRun(resume, questions.length));
  const [answer, setAnswer] = useState<StepAnswer | null>(null);
  const [verdict, setVerdict] = useState<LearningVerdict | null>(null);

  const queue = [...questions.map((_, i) => i), ...run.retries];
  const finished = run.position >= queue.length;
  const index = queue[run.position] ?? 0;
  const question = questions[index];
  const retry = run.position >= questions.length;
  const upcoming = questions[queue[run.position + 1] ?? -1]?.step;

  const advance = () => {
    setRun((state) => ({
      ...state,
      position: state.position + 1,
      slips: 0,
      resumed: false,
      seconds: Math.round((Date.now() - state.startedAt) / 1000),
    }));
    setAnswer(null);
    setVerdict(null);
    learningSound.tap();
  };

  const reveal = (given: StepAnswer, result: LearningVerdict) => {
    given.onVerdict?.(result);
    const slips = given.response.slips ?? 0;
    setVerdict(
      !result.ok && slips > LEARNING_SLIPS_ALLOWED
        ? { ...result, note: t.tooManyTries(slips) }
        : result,
    );
    if (result.ok) learningSound.good();
    else learningSound.bad();
  };

  const submit = () => {
    if (verdict) return advance();
    if (!question || !answer || mutations.checking) return;
    const { step } = question;
    const lesson = step.kind === 'lesson';
    if (stop === null) {
      if (lesson) return advance();
      mutations.practiseStep(
        { unit, stop: question.stop, stepId: step.id, response: answer.response, retry },
        {
          onSuccess: (result) => {
            const streak = result.ok ? run.streak + 1 : 0;
            setRun({
              ...run,
              graded: run.graded + 1,
              right: run.right + (result.ok ? 1 : 0),
              streak,
              best: Math.max(run.best, streak),
              xp: run.xp + (result.ok ? xpGain(retry, streak) : 0),
              retries: result.ok || retry ? run.retries : [...run.retries, index],
            });
            reveal(answer, result);
          },
        },
      );
      return;
    }
    mutations.answerStep(
      { unit, stop, stepId: step.id, response: answer.response, day: localDay(), retry, lesson },
      {
        onSuccess: (outcome) => {
          if (outcome.run) {
            const { right, graded, streak, best, xp, retries } = outcome.run;
            setRun((state) => ({ ...state, right, graded, streak, best, xp, retries }));
          } else {
            setRun((state) => ({ ...state, result: outcome.result }));
          }
          if (lesson) return advance();
          reveal(answer, outcome.verdict);
        },
      },
    );
  };

  const tryStep = async (response: LearningResponse) => {
    if (!question) return null;
    const target = stop === null ? null : question.stop;
    try {
      return await mutations.tryStep({
        unit,
        stop: target,
        stepId: question.step.id,
        response,
      });
    } catch {
      return null;
    }
  };

  const startOver = () => {
    setRun(freshRun(run.attempt + 1));
    setAnswer(null);
    setVerdict(null);
    mutations.clearCheckpoint(unit);
  };

  const summary = run.result ?? {
    ...starsFor(run.right, run.graded),
    xp: run.xp,
    streak: run.best,
    seconds: run.seconds,
  };

  const complete = () => (stop === null ? null : { stop, stars: summary.stars });

  const problem = mutations.error
    ? getApiErrorCode(mutations.error) === 'STEP_OUT_OF_ORDER'
      ? t.outOfSync
      : t.notChecked
    : mutations.failed
      ? t.notSaved
      : null;

  return {
    run,
    summary,
    total: queue.length,
    finished,
    question,
    retry,
    upcoming,
    answer,
    verdict,
    checking: mutations.checking,
    problem,
    setAnswer,
    submit,
    tryStep,
    startOver,
    complete,
    saveText: (stepId: string, body: string) => mutations.saveText({ stepId, unit, body }),
  };
}
