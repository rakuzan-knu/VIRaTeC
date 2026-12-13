import type { AdminLearningReport } from '@viratec/contracts';
import { LEARNING_UNITS, loadUnitContent } from '@/entities/learning';
import type { LearningReportMessages } from '../model/learningMessages';
import { csvCell } from './attendeesCsv';

export interface ReportTables {
  stops: string[][];
  mistakes: string[][];
  texts: string[][];
}

async function loadPrompts(units: number[]) {
  const contents = await Promise.all([...new Set(units)].map((unit) => loadUnitContent(unit)));
  return new Map(
    contents.flatMap((stops) =>
      stops.flatMap((stop) => stop.steps.map((step) => [step.id, step.prompt] as const)),
    ),
  );
}

export async function buildReportTables(
  report: AdminLearningReport,
  t: LearningReportMessages,
): Promise<ReportTables> {
  const mistaken = report.answers.filter((answer) => answer.wrong > 0);
  const prompts = await loadPrompts([...mistaken, ...report.texts].map((row) => row.unit));
  const stopName = (unit: number, stop: number) =>
    LEARNING_UNITS[unit]?.stops[stop]?.title ?? String(stop + 1);
  return {
    stops: report.stops.map((row) => [
      t.unit(row.unit),
      stopName(row.unit, row.stop),
      String(row.stars),
      String(row.xp),
      row.completedAt.slice(0, 10),
    ]),
    mistakes: mistaken.map((row) => [
      t.unit(row.unit),
      stopName(row.unit, row.stop),
      prompts.get(row.stepId) ?? row.stepId,
      String(row.right),
      String(row.wrong),
      row.open ? t.openStatus : t.fixed,
    ]),
    texts: report.texts.map((row) => [
      t.unit(row.unit),
      prompts.get(row.stepId) ?? t.story,
      row.body,
      row.updatedAt.slice(0, 10),
    ]),
  };
}

export const reportHeaders = (t: LearningReportMessages) => ({
  stops: [t.unit(0).replace(/ 0$/, ''), t.stop, t.stars, t.xp, t.completed],
  mistakes: [t.unit(0).replace(/ 0$/, ''), t.stop, t.task, t.right, t.wrong, t.status],
  texts: [t.unit(0).replace(/ 0$/, ''), t.task, t.text, t.updated],
});

export function reportCsvHref(
  { user, days }: AdminLearningReport,
  tables: ReportTables,
  t: LearningReportMessages,
) {
  const headers = reportHeaders(t);
  const rows = [
    [t.learner, user.name, user.email],
    [t.days(days.length)],
    [],
    [t.progress],
    headers.stops,
    ...tables.stops,
    [],
    [t.answers],
    headers.mistakes,
    ...tables.mistakes,
    [],
    [t.writing],
    headers.texts,
    ...tables.texts,
  ];
  const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
  return `data:text/csv;charset=utf-8,${encodeURIComponent(`\uFEFF${csv}`)}`;
}
