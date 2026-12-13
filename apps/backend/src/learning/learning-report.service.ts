import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  ADMIN_PAGE_SIZE,
  type AdminLearningMistakes,
  type AdminLearningReport,
  type AdminLearningRow,
  type AdminPage,
  type FacultyDivision,
  type StudyLevel,
} from '@viratec/contracts';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../security/audit.service';
import type { ClientContext } from '../common/decorators/client-context.decorator';
import type { LearnerFilterQueryDto, ListLearnersQueryDto } from './dto/learning.dto';
import { LEARNING_ANSWERS_MAX, LEARNING_TEXTS_MAX } from './learning.service';

export const LEARNING_EXPORT_MAX = 2000;
const MISTAKES_MAX = 20;

const LEARNER_SELECT = {
  id: true,
  name: true,
  email: true,
  faculty: true,
  studyLevel: true,
  studyYear: true,
  learningStops: { select: { stars: true, xp: true, updatedAt: true } },
  learningAnswers: {
    select: { updatedAt: true },
    orderBy: { updatedAt: 'desc' },
    take: 1,
  },
  _count: { select: { learningTexts: true, learningAnswers: { where: { open: true } } } },
} satisfies Prisma.UserSelect;

type Learner = Prisma.UserGetPayload<{ select: typeof LEARNER_SELECT }>;

export function toLearnerRow(user: Learner): AdminLearningRow {
  const moments = [...user.learningStops, ...user.learningAnswers].map((row) =>
    row.updatedAt.getTime(),
  );
  return {
    userId: user.id,
    name: user.name,
    email: user.email,
    stopsDone: user.learningStops.length,
    stars: user.learningStops.reduce((total, row) => total + row.stars, 0),
    xp: user.learningStops.reduce((total, row) => total + row.xp, 0),
    openMistakes: user._count.learningAnswers,
    texts: user._count.learningTexts,
    lastActiveAt: new Date(Math.max(0, ...moments)).toISOString(),
    faculty: user.faculty as FacultyDivision,
    studyLevel: user.studyLevel as StudyLevel | null,
    studyYear: user.studyYear,
  };
}

function learnerWhere({
  search,
  faculty,
  studyLevel,
  studyYear,
}: LearnerFilterQueryDto): Prisma.UserWhereInput {
  const term = search?.trim();
  return {
    faculty,
    studyLevel,
    studyYear,
    AND: [
      { OR: [{ learningStops: { some: {} } }, { learningAnswers: { some: {} } }] },
      term
        ? {
            OR: [
              { name: { contains: term, mode: 'insensitive' } },
              { email: { contains: term, mode: 'insensitive' } },
            ],
          }
        : {},
    ],
  };
}

@Injectable()
export class LearningReportService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async learners(query: ListLearnersQueryDto): Promise<AdminPage<AdminLearningRow>> {
    const page = query.page ?? 1;
    const where = learnerWhere(query);
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: LEARNER_SELECT,
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        skip: (page - 1) * ADMIN_PAGE_SIZE,
        take: ADMIN_PAGE_SIZE,
      }),
      this.prisma.user.count({ where }),
    ]);
    return { items: users.map(toLearnerRow), total, page, pageSize: ADMIN_PAGE_SIZE };
  }

  async exportLearners(
    actorId: string,
    query: LearnerFilterQueryDto,
    client: ClientContext,
  ): Promise<AdminLearningRow[]> {
    const users = await this.prisma.user.findMany({
      where: learnerWhere(query),
      select: LEARNER_SELECT,
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      take: LEARNING_EXPORT_MAX,
    });
    await this.audit.record({
      action: 'admin.learning_exported',
      actorId,
      metadata: { rows: users.length },
      client,
    });
    return users.map(toLearnerRow);
  }

  async mistakes(query: LearnerFilterQueryDto): Promise<AdminLearningMistakes> {
    const user = learnerWhere(query);
    const by = ['stepId', 'unit', 'stop'] as const;
    const [attempted, failed] = await Promise.all([
      this.prisma.learningAnswer.groupBy({
        by: [...by],
        where: { user },
        _count: { userId: true },
      }),
      this.prisma.learningAnswer.groupBy({
        by: [...by],
        where: { user, wrong: { gt: 0 } },
        _count: { userId: true },
      }),
    ]);
    const failures = new Map(failed.map((row) => [row.stepId, row._count.userId]));
    const items = attempted
      .map(({ stepId, unit, stop, _count }) => ({
        stepId,
        unit,
        stop,
        learners: _count.userId,
        failed: failures.get(stepId) ?? 0,
      }))
      .filter((item) => item.failed > 0)
      .sort((a, b) => b.failed / b.learners - a.failed / a.learners || b.failed - a.failed)
      .slice(0, MISTAKES_MAX);
    return { items };
  }

  async report(
    actorId: string,
    userId: string,
    client: ClientContext,
  ): Promise<AdminLearningReport> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true },
    });
    if (!user) throw new NotFoundException('User not found');

    const [stops, answers, texts, days] = await Promise.all([
      this.prisma.learningStopProgress.findMany({
        where: { userId },
        select: { unit: true, stop: true, stars: true, xp: true, completedAt: true },
        orderBy: [{ unit: 'asc' }, { stop: 'asc' }],
      }),
      this.prisma.learningAnswer.findMany({
        where: { userId },
        select: { stepId: true, unit: true, stop: true, right: true, wrong: true, open: true },
        orderBy: [{ unit: 'asc' }, { stop: 'asc' }, { stepId: 'asc' }],
        take: LEARNING_ANSWERS_MAX,
      }),
      this.prisma.learningText.findMany({
        where: { userId },
        select: { stepId: true, unit: true, body: true, updatedAt: true },
        orderBy: [{ unit: 'asc' }, { stepId: 'asc' }],
        take: LEARNING_TEXTS_MAX,
      }),
      this.prisma.learningDay.findMany({
        where: { userId },
        select: { day: true },
        orderBy: { day: 'desc' },
        take: 400,
      }),
    ]);

    await this.audit.record({
      action: 'admin.learning_report_viewed',
      actorId,
      targetType: 'user',
      targetId: userId,
      client,
    });

    return {
      user,
      stops: stops.map((row) => ({ ...row, completedAt: row.completedAt.toISOString() })),
      answers,
      texts: texts.map((row) => ({ ...row, updatedAt: row.updatedAt.toISOString() })),
      days: days.map(({ day }) => day.toISOString().slice(0, 10)),
    };
  }
}
