import { BadRequestException, Injectable } from '@nestjs/common';
import {
  LearningCheckpointSchema,
  LEARNING_STOPS,
  LEARNING_XP_MAX,
  type LearningState,
  type LearningText,
} from '@viratec/contracts';
import { PrismaService } from '../prisma/prisma.service';
import { RATE_LIMITS, RateLimitService } from '../security/rate-limit.service';
import type { SaveTextDto } from './dto/learning.dto';

export const LEARNING_ANSWERS_MAX = 600;
export const LEARNING_TEXTS_MAX = 400;
const DAYS_LIMIT = 400;
const DAY_DRIFT_MS = 2 * 24 * 60 * 60_000;

const toDay = (date: Date) => date.toISOString().slice(0, 10);

export function learningDay(day: string, now = new Date()) {
  const date = new Date(`${day}T00:00:00.000Z`);
  const valid =
    !Number.isNaN(date.getTime()) && Math.abs(date.getTime() - now.getTime()) < DAY_DRIFT_MS;
  return valid ? date : new Date(`${toDay(now)}T00:00:00.000Z`);
}

export function assertStop(unit: number, stop: number) {
  const stops = LEARNING_STOPS[unit];
  if (stops === undefined || stop < 0 || stop >= stops) {
    throw new BadRequestException({ message: 'Unknown learning stop', code: 'UNKNOWN_STOP' });
  }
}

function assertStepOfUnit(stepId: string, unit: number) {
  if (!stepId.startsWith(`u${unit}-`)) {
    throw new BadRequestException({ message: 'Unknown learning step', code: 'UNKNOWN_STEP' });
  }
}

const limitReached = () =>
  new BadRequestException({ message: 'Learning records limit reached', code: 'LEARNING_LIMIT' });

export interface CountedAnswer {
  stepId: string;
  unit: number;
  stop: number;
  correct: boolean;
  retry: boolean;
}

@Injectable()
export class LearningService {
  constructor(
    private prisma: PrismaService,
    private rateLimit: RateLimitService,
  ) {}

  async state(userId: string): Promise<LearningState> {
    const [stops, checkpoints, mistakes, days] = await Promise.all([
      this.prisma.learningStopProgress.findMany({
        where: { userId },
        select: { unit: true, stop: true, stars: true, xp: true, updatedAt: true },
        orderBy: [{ unit: 'asc' }, { stop: 'asc' }],
      }),
      this.prisma.learningCheckpoint.findMany({
        where: { userId },
        select: { unit: true, stop: true, data: true, updatedAt: true },
      }),
      this.prisma.learningAnswer.findMany({
        where: { userId, open: true },
        select: { stepId: true, unit: true, stop: true },
      }),
      this.prisma.learningDay.findMany({
        where: { userId },
        select: { day: true },
        orderBy: { day: 'desc' },
        take: DAYS_LIMIT,
      }),
    ]);
    const latest = [...stops, ...checkpoints].sort(
      (a, b) => b.updatedAt.getTime() - a.updatedAt.getTime(),
    )[0];
    return {
      stops: stops.map(({ unit, stop, stars, xp }) => ({ unit, stop, stars, xp })),
      checkpoints: checkpoints.flatMap(({ unit, stop, data }) => {
        const parsed = LearningCheckpointSchema.safeParse(data);
        return parsed.success ? [{ unit, stop, data: parsed.data }] : [];
      }),
      mistakes,
      days: days.map(({ day }) => toDay(day)),
      lastUnit: latest?.unit ?? null,
    };
  }

  async texts(userId: string): Promise<LearningText[]> {
    const rows = await this.prisma.learningText.findMany({
      where: { userId },
      select: { stepId: true, unit: true, body: true, updatedAt: true },
      orderBy: [{ unit: 'asc' }, { stepId: 'asc' }],
      take: LEARNING_TEXTS_MAX,
    });
    return rows.map((row) => ({ ...row, updatedAt: row.updatedAt.toISOString() }));
  }

  async clearCheckpoint(userId: string, unit: number) {
    await this.prisma.learningCheckpoint.deleteMany({ where: { userId, unit } });
    return { saved: true };
  }

  async complete(
    userId: string,
    unit: number,
    stop: number,
    result: { stars: number; xp: number },
    day: Date,
  ) {
    const key = { userId_unit_stop: { userId, unit, stop } };
    await this.prisma.$transaction(async (tx) => {
      const before = await tx.learningStopProgress.findUnique({
        where: key,
        select: { stars: true, xp: true },
      });
      const best = {
        stars: Math.max(before?.stars ?? 0, result.stars),
        xp: Math.min(Math.max(before?.xp ?? 0, result.xp), LEARNING_XP_MAX),
      };
      await tx.learningStopProgress.upsert({
        where: key,
        create: { userId, unit, stop, ...best },
        update: best,
      });
      await tx.learningCheckpoint.deleteMany({ where: { userId, unit, stop } });
      await tx.learningDay.upsert({
        where: { userId_day: { userId, day } },
        create: { userId, day },
        update: {},
      });
    });
  }

  async count(userId: string, answer: CountedAnswer) {
    const { stepId, unit, stop, correct, retry } = answer;
    const key = { userId_stepId: { userId, stepId } };
    const existing = await this.prisma.learningAnswer.findUnique({
      where: key,
      select: { stepId: true },
    });
    if (!existing) {
      const count = await this.prisma.learningAnswer.count({ where: { userId } });
      if (count >= LEARNING_ANSWERS_MAX) throw limitReached();
    }
    await this.prisma.learningAnswer.upsert({
      where: key,
      create: {
        userId,
        stepId,
        unit,
        stop,
        right: correct ? 1 : 0,
        wrong: correct ? 0 : 1,
        open: !correct,
      },
      update: correct
        ? { right: { increment: 1 }, ...(retry ? {} : { open: false }) }
        : { wrong: { increment: 1 }, open: true },
    });
  }

  async saveText(userId: string, dto: SaveTextDto) {
    assertStepOfUnit(dto.stepId, dto.unit);
    await this.throttle(userId);
    if (!dto.body.trim()) {
      await this.prisma.learningText.deleteMany({ where: { userId, stepId: dto.stepId } });
      return { saved: true };
    }
    const key = { userId_stepId: { userId, stepId: dto.stepId } };
    const existing = await this.prisma.learningText.findUnique({
      where: key,
      select: { stepId: true },
    });
    if (!existing) {
      const count = await this.prisma.learningText.count({ where: { userId } });
      if (count >= LEARNING_TEXTS_MAX) throw limitReached();
    }
    await this.prisma.learningText.upsert({
      where: key,
      create: { userId, stepId: dto.stepId, unit: dto.unit, body: dto.body },
      update: { body: dto.body },
    });
    return { saved: true };
  }

  async resetUnit(userId: string, unit: number) {
    assertStop(unit, 0);
    const where = { userId, unit };
    await this.prisma.$transaction([
      this.prisma.learningStopProgress.deleteMany({ where }),
      this.prisma.learningCheckpoint.deleteMany({ where }),
      this.prisma.learningAnswer.deleteMany({ where }),
      this.prisma.learningText.deleteMany({ where }),
    ]);
    return { saved: true };
  }

  private throttle(userId: string) {
    return this.rateLimit.consume(`learning:write:${userId}`, RATE_LIMITS.learningWritePerAccount);
  }
}
