import type { AdminLearningMistakes, AdminLearningRow } from '@viratec/contracts';
import { LEARNING_UNITS, loadUnitContent } from '@/entities/learning';
import type { LearningReportMessages } from '../model/learningMessages';
import { csvCell } from './attendeesCsv';

export interface MistakeRow {
  stepId: string;
  unit: number;
  stop: string;
  prompt: string;
  failed: number;
  learners: number;
}

export async function buildMistakeRows({ items }: AdminLearningMistakes): Promise<MistakeRow[]> {
  const units = [...new Set(items.map((item) => item.unit))];
  const contents = await Promise.all(units.map((unit) => loadUnitContent(unit)));
  const prompts = new Map(
    contents.flatMap((stops) =>
      stops.flatMap((stop) => stop.steps.map((step) => [step.id, step.prompt] as const)),
    ),
  );
  return items.map(({ stepId, unit, stop, failed, learners }) => ({
    stepId,
    unit,
    stop: LEARNING_UNITS[unit]?.stops[stop]?.title ?? String(stop + 1),
    prompt: prompts.get(stepId) ?? stepId,
    failed,
    learners,
  }));
}

export function downloadGroupCsv(
  rows: AdminLearningRow[],
  describe: (row: AdminLearningRow) => (string | number)[],
  t: LearningReportMessages,
) {
  const header = [
    t.learner,
    t.email,
    t.faculty,
    t.level,
    t.year,
    t.stops,
    t.stars,
    t.xp,
    t.mistakes,
    t.texts,
    t.lastActive,
  ];
  const body = rows.map((row) => [
    row.name,
    row.email,
    ...describe(row),
    row.stopsDone,
    row.stars,
    row.xp,
    row.openMistakes,
    row.texts,
    row.lastActiveAt.slice(0, 10),
  ]);
  const csv = [header, ...body]
    .map((row) => row.map((cell) => csvCell(String(cell))).join(','))
    .join('\r\n');
  const link = document.createElement('a');
  link.href = `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${csv}`)}`;
  link.download = 'viratec-learning-group.csv';
  link.click();
}
