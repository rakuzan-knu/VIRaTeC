import assert from 'node:assert/strict';
import test from 'node:test';
import { UNITS } from '../dist/learning/content/index.js';
import { gradeStep, tryStep } from '../dist/learning/grading.js';
import {
  advanceRun,
  LearningRunService,
  runResult,
} from '../dist/learning/learning-run.service.js';
import {
  assertStop,
  LEARNING_ANSWERS_MAX,
  LearningService,
  learningDay,
} from '../dist/learning/learning.service.js';
import { publicStop } from '../dist/learning/public-content.js';
import { hasCode } from './support.ts';

interface Progress {
  stars: number;
  xp: number;
}

interface Upsert {
  create: Record<string, unknown>;
  update: Record<string, unknown>;
}

const rateLimit = { consume: async () => undefined };
interface Step {
  id: string;
  kind: string;
  options: string[];
  answer: number;
  answers: string[];
  pairs: string[][];
}

const stops = (UNITS as unknown as { steps: Step[] }[][]).flat();
const pick = (kind: string) => {
  const step = stops.flatMap((stop) => stop.steps).find((item) => item.kind === kind);
  assert.ok(step, kind);
  return step;
};
const grade = (step: Step, response: object, slips = 0): { ok: boolean; reveal?: string[] } =>
  gradeStep(step as never, response, slips)!;

function setup(before: Progress | null = null, answers = 0) {
  const calls: Record<string, Upsert[]> = { progress: [], answers: [] };
  const deleted: unknown[] = [];
  const tx = {
    learningStopProgress: {
      findUnique: async () => before,
      upsert: async (args: Upsert) => calls.progress?.push(args),
    },
    learningCheckpoint: { deleteMany: async (args: unknown) => deleted.push(args) },
    learningDay: { upsert: async () => undefined },
  };
  const prisma = {
    $transaction: async <T>(run: (client: typeof tx) => Promise<T>) => run(tx),
    learningAnswer: {
      findUnique: async () => null,
      count: async () => answers,
      upsert: async (args: Upsert) => calls.answers?.push(args),
    },
    learningCheckpoint: { findUnique: async () => null, upsert: async () => undefined },
  };
  const service = new LearningService(prisma as never, rateLimit as never);
  const runs = new LearningRunService(prisma as never, rateLimit as never, service);
  return { service, runs, calls, deleted };
}

const answer = { stepId: 'u2-april-total', unit: 2, stop: 0, correct: true, retry: false };

test('a replayed stop keeps the best stars and experience', async () => {
  const { service, calls, deleted } = setup({ stars: 3, xp: 60 });

  await service.complete('user', 2, 0, { stars: 1, xp: 20 }, new Date('2026-12-12'));

  assert.deepEqual(calls.progress?.[0]?.update, { stars: 3, xp: 60 });
  assert.deepEqual(deleted, [{ where: { userId: 'user', unit: 2, stop: 0 } }]);
});

test('stops outside the catalog are refused', () => {
  assert.throws(() => assertStop(9, 0), hasCode(400, 'UNKNOWN_STOP'));
  assert.throws(() => assertStop(2, 5), hasCode(400, 'UNKNOWN_STOP'));
  assert.doesNotThrow(() => assertStop(2, 4));
});

test('a date far from the server clock is replaced', () => {
  const now = new Date('2026-12-12T10:00:00.000Z');

  assert.equal(learningDay('2026-12-13', now).toISOString(), '2026-12-13T00:00:00.000Z');
  assert.equal(learningDay('2020-01-01', now).toISOString(), '2026-12-12T00:00:00.000Z');
  assert.equal(learningDay('2026-13-45', now).toISOString(), '2026-12-12T00:00:00.000Z');
});

test('a correct retry does not clear the mistake', async () => {
  const { service, calls } = setup();

  await service.count('user', { ...answer, retry: true });
  await service.count('user', answer);

  assert.deepEqual(calls.answers?.[0]?.update, { right: { increment: 1 } });
  assert.deepEqual(calls.answers?.[1]?.update, { right: { increment: 1 }, open: false });
});

test('records over the limit are refused', async () => {
  await assert.rejects(
    setup(null, LEARNING_ANSWERS_MAX).service.count('user', answer),
    hasCode(400, 'LEARNING_LIMIT'),
  );
});

test('public tasks carry no answers or explanations', () => {
  for (const stop of stops) {
    for (const step of publicStop(stop as never).steps as { id: string }[]) {
      for (const key of ['answer', 'answers', 'extra', 'pairs', 'note', 'model']) {
        assert.ok(!(key in step), `${step.id} exposes ${key}`);
      }
    }
  }
});

test('the server grades each pick', () => {
  const choice = pick('choice');
  const cloze = pick('cloze');
  const match = pick('match');
  const right = { items: [choice.options[choice.answer] ?? ''] };
  const pairs = match.pairs.map(([a, b]) => [a ?? '', b ?? ''] as [string, string]);

  assert.equal(grade(choice, right).ok, true);
  assert.equal(grade(choice, { items: ['?'] }).ok, false);
  assert.deepEqual(grade(cloze, { items: [] }).reveal, cloze.answers);
  assert.equal(grade(match, { pairs }, 2).ok, true);
  assert.equal(grade(match, { pairs }, 3).ok, false);
  assert.deepEqual(tryStep(match as never, { pairs: [pairs[0] ?? ['', '']] }), { correct: true });
  assert.deepEqual(tryStep(match as never, { pairs: [['?', '?']] }), { correct: false });
});

test('the server counts stars and experience and repeats a wrong task once', () => {
  const start = {
    position: 0,
    of: 2,
    right: 0,
    graded: 0,
    streak: 0,
    best: 0,
    xp: 0,
    seconds: 0,
    retries: [],
    slips: 2,
    at: 1000,
  };
  const wrong = advanceRun(start, 0, 2, { ok: false, note: '' }, 3000);
  const right = advanceRun(wrong, 1, 2, { ok: true, note: '' }, 5000);
  const last = advanceRun(right, 0, 2, { ok: true, note: '' }, 7000);

  assert.deepEqual(wrong.retries, [0]);
  assert.equal(wrong.of, 3);
  assert.equal(wrong.slips, 0);
  assert.equal(last.position, last.of);
  assert.deepEqual(runResult(last), { stars: 1, accuracy: 67, xp: 15, streak: 2, seconds: 6 });
});

test('a task out of turn is refused', async () => {
  const second = stops[0]?.steps[1];
  assert.ok(second);

  await assert.rejects(
    setup().runs.answer('user', 0, 0, { stepId: second.id, response: {}, day: '2026-12-12' }),
    hasCode(400, 'STEP_OUT_OF_ORDER'),
  );
});
