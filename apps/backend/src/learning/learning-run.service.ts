import { BadRequestException, Injectable } from '@nestjs/common';
import {
  LearningCheckpointSchema,
  LearningResponseSchema,
  LEARNING_RETRIES_MAX,
  starsFor,
  xpGain,
  type LearningAnswerOutcome,
  type LearningCheckpointData,
  type LearningRunResult,
  type LearningTry,
  type LearningVerdict,
} from '@viratec/contracts';
import { PrismaService } from '../prisma/prisma.service';
import { RATE_LIMITS, RateLimitService } from '../security/rate-limit.service';
import { UNITS, type KeyedStep } from './content';
import type { AnswerStepDto, PracticeAnswerDto, TryStepDto } from './dto/learning.dto';
import { gradeStep, tryStep } from './grading';
import { assertStop, LearningService, learningDay } from './learning.service';

const unknownStep = () =>
  new BadRequestException({ message: 'Unknown learning step', code: 'UNKNOWN_STEP' });

const outOfOrder = () =>
  new BadRequestException({ message: 'This task is not next', code: 'STEP_OUT_OF_ORDER' });

function stopSteps(unit: number, stop: number) {
  assertStop(unit, stop);
  return UNITS[unit]?.[stop]?.steps ?? [];
}

function findStep(stepId: string) {
  for (const [unit, stops] of UNITS.entries()) {
    for (const [stop, content] of stops.entries()) {
      const step = content.steps.find((item) => item.id === stepId);
      if (step) return { unit, stop, step };
    }
  }
  throw unknownStep();
}

function parseResponse(value: unknown) {
  const parsed = LearningResponseSchema.safeParse(value);
  if (!parsed.success) throw new BadRequestException('Invalid answer');
  return parsed.data;
}

const freshRun = (of: number, now: number): LearningCheckpointData => ({
  position: 0,
  of,
  right: 0,
  graded: 0,
  streak: 0,
  best: 0,
  xp: 0,
  seconds: 0,
  retries: [],
  slips: 0,
  at: now,
});

export function advanceRun(
  run: LearningCheckpointData,
  index: number,
  count: number,
  verdict: LearningVerdict | null,
  now: number,
): LearningCheckpointData {
  const retry = run.position >= count;
  const next = {
    ...run,
    position: run.position + 1,
    slips: 0,
    seconds: Math.max(0, Math.round((now - run.at) / 1000)),
  };
  if (!verdict) return next;
  const streak = verdict.ok ? run.streak + 1 : 0;
  const retries =
    verdict.ok || retry || run.retries.length >= LEARNING_RETRIES_MAX
      ? run.retries
      : [...run.retries, index];
  return {
    ...next,
    graded: run.graded + 1,
    right: run.right + (verdict.ok ? 1 : 0),
    streak,
    best: Math.max(run.best, streak),
    xp: run.xp + (verdict.ok ? xpGain(retry, streak) : 0),
    retries,
    of: count + retries.length,
  };
}

export function runResult(run: LearningCheckpointData): LearningRunResult {
  const { stars, accuracy } = starsFor(run.right, run.graded);
  return { stars, accuracy, xp: run.xp, streak: run.best, seconds: run.seconds };
}

@Injectable()
export class LearningRunService {
  constructor(
    private prisma: PrismaService,
    private rateLimit: RateLimitService,
    private learning: LearningService,
  ) {}

  async answer(
    userId: string,
    unit: number,
    stop: number,
    dto: AnswerStepDto,
  ): Promise<LearningAnswerOutcome> {
    const steps = stopSteps(unit, stop);
    const response = parseResponse(dto.response);
    await this.throttle(userId);
    const now = Date.now();
    const { run, step, index } = await this.current(userId, unit, stop, steps, dto.stepId, now);
    const verdict = gradeStep(step, response, run.slips);
    const graded = step.kind !== 'lesson';
    if (graded) {
      await this.learning.count(userId, {
        stepId: step.id,
        unit,
        stop,
        correct: verdict.ok,
        retry: run.position >= steps.length,
      });
    }
    const next = advanceRun(run, index, steps.length, graded ? verdict : null, now);
    if (next.position < next.of) {
      await this.save(userId, unit, stop, next);
      return { verdict, run: next, result: null };
    }
    const result = runResult(next);
    await this.learning.complete(userId, unit, stop, result, learningDay(dto.day));
    return { verdict, run: null, result };
  }

  async try(userId: string, unit: number, stop: number, dto: TryStepDto): Promise<LearningTry> {
    const steps = stopSteps(unit, stop);
    const response = parseResponse(dto.response);
    await this.throttle(userId);
    const now = Date.now();
    const { run, step } = await this.current(userId, unit, stop, steps, dto.stepId, now);
    const outcome = tryStep(step, response);
    if (!outcome) throw unknownStep();
    if (!outcome.correct) {
      await this.save(userId, unit, stop, { ...run, slips: run.slips + 1 });
    }
    return outcome;
  }

  async practise(userId: string, dto: PracticeAnswerDto): Promise<LearningVerdict> {
    const response = parseResponse(dto.response);
    await this.throttle(userId);
    const { unit, stop, step } = await this.mistaken(userId, dto.stepId);
    const verdict = gradeStep(step, response, response.slips ?? 0);
    await this.learning.count(userId, {
      stepId: step.id,
      unit,
      stop,
      correct: verdict.ok,
      retry: dto.retry,
    });
    return verdict;
  }

  async practiseTry(userId: string, dto: TryStepDto): Promise<LearningTry> {
    const response = parseResponse(dto.response);
    await this.throttle(userId);
    const { step } = await this.mistaken(userId, dto.stepId);
    const outcome = tryStep(step, response);
    if (!outcome) throw unknownStep();
    return outcome;
  }

  private async mistaken(userId: string, stepId: string) {
    const found = findStep(stepId);
    const record = await this.prisma.learningAnswer.findUnique({
      where: { userId_stepId: { userId, stepId } },
      select: { wrong: true },
    });
    if (!record?.wrong) throw outOfOrder();
    return found;
  }

  private async current(
    userId: string,
    unit: number,
    stop: number,
    steps: KeyedStep[],
    stepId: string,
    now: number,
  ) {
    const saved = await this.prisma.learningCheckpoint.findUnique({
      where: { userId_unit: { userId, unit } },
      select: { stop: true, data: true },
    });
    const parsed = saved?.stop === stop ? LearningCheckpointSchema.safeParse(saved.data) : null;
    const stored = parsed?.success ? { ...parsed.data, at: parsed.data.at || now } : null;
    const known = (state: LearningCheckpointData) =>
      state.position < steps.length
        ? state.position
        : (state.retries[state.position - steps.length] ?? -1);
    const run = stored && steps[known(stored)] ? stored : freshRun(steps.length, now);
    const index = known(run);
    const step = steps[index];
    if (!step || step.id !== stepId) throw outOfOrder();
    return { run, step, index };
  }

  private save(userId: string, unit: number, stop: number, data: LearningCheckpointData) {
    const values = { stop, data: { ...data } };
    return this.prisma.learningCheckpoint.upsert({
      where: { userId_unit: { userId, unit } },
      create: { userId, unit, ...values },
      update: values,
    });
  }

  private throttle(userId: string) {
    return this.rateLimit.consume(`learning:write:${userId}`, RATE_LIMITS.learningWritePerAccount);
  }
}
