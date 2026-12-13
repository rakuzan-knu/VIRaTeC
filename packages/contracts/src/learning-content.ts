import { z } from 'zod';

export interface ChartGroup {
  label: string;
  a: number;
  b?: number;
}

export interface BarsOptions {
  max?: number;
  min?: number;
  title?: string;
  unit?: string;
  values?: boolean;
}

export interface LineSeries {
  name: string;
  values: number[];
  tone: number;
}

export interface ScatterPoint {
  x: number;
  y: number;
  label: string;
  tone?: number;
}

export interface TileItem {
  title: string;
  labels: string[];
  values: number[];
  tone: number;
  threshold?: number;
}

export type MapMeasure = 'rate' | 'incidents' | 'coverage';

export type LearningVisual =
  | { type: 'bars'; groups: ChartGroup[]; options: BarsOptions }
  | { type: 'yearLegend' }
  | { type: 'keys'; items: { name: string; tone: number }[] }
  | { type: 'pie'; title: string; names: string[]; values: number[]; unit: string }
  | {
      type: 'lines';
      title: string;
      labels: string[];
      series: LineSeries[];
      max: number;
      threshold?: number;
    }
  | {
      type: 'scatter';
      title: string;
      xLabel: string;
      points: ScatterPoint[];
      xRange: number[];
      yMax: number;
    }
  | { type: 'map'; title: string; measure: MapMeasure }
  | { type: 'table'; rows: string[][]; flags: number[][] }
  | { type: 'tiles'; items: TileItem[] }
  | { type: 'note'; who: string; text: string };

export interface StepGuide {
  todo: string;
  uk: string;
  how: string[];
  words: string[][];
}

export interface LearningStepBase {
  id: string;
  prompt: string;
  visuals: LearningVisual[];
  guide?: StepGuide;
}

export interface LessonStep extends LearningStepBase {
  kind: 'lesson';
  points: string[][];
}

export interface ChoiceStep extends LearningStepBase {
  kind: 'choice';
  options: string[];
}

export interface NumericStep extends LearningStepBase {
  kind: 'numeric';
  unit: string;
}

export interface SortStep extends LearningStepBase {
  kind: 'sort';
  buckets: string[];
  cards: string[];
}

export interface MatchStep extends LearningStepBase {
  kind: 'match';
  left: string[];
  right: string[];
}

export interface OrderStep extends LearningStepBase {
  kind: 'order';
  pieces: string[];
}

export interface ClozeStep extends LearningStepBase {
  kind: 'cloze';
  text: string;
  gaps: number;
  options: string[];
}

export interface WritingCriteria {
  min: number;
  max: number;
  names: string;
  pattern: string;
  figures: string[] | null;
}

export interface WriteStep extends LearningStepBase, WritingCriteria {
  kind: 'write';
  placeholder: string;
}

export interface ClaimStep extends LearningStepBase {
  kind: 'claim';
  claim: number;
  fields: { title: string; options: string[] }[];
}

export interface LabStep extends LearningStepBase {
  kind: 'scanner' | 'forge' | 'baseline' | 'repair' | 'predict' | 'speak';
}

export type LearningStepContent =
  | LessonStep
  | ChoiceStep
  | NumericStep
  | SortStep
  | MatchStep
  | OrderStep
  | ClozeStep
  | WriteStep
  | ClaimStep
  | LabStep;

export interface LearningStopContent {
  step: string;
  title: string;
  blurb: string;
  color: number;
  landmark: string;
  steps: LearningStepContent[];
}

export const LEARNING_SERVICES = [
  { name: 'Data preparation', short: 'Data prep', y25: 122, y26: 158 },
  { name: 'SQL troubleshooting', short: 'SQL', y25: 96, y26: 111 },
  { name: 'Dashboard support', short: 'Dashboards', y25: 84, y26: 132 },
  { name: 'Report review', short: 'Reports', y25: 70, y26: 76 },
  { name: 'Methodology guidance', short: 'Methods', y25: 58, y26: 75 },
] as const;

export const LEARNING_SCANNER_ROWS = (() => {
  const rows = [
    ...LEARNING_SERVICES.map((s, i) => ({
      id: `R2025-0${i + 1}`,
      name: String(s.name),
      count: `${s.y25}`,
    })),
    ...LEARNING_SERVICES.map((s, i) => ({
      id: `R2026-0${i + 1}`,
      name: String(s.name),
      count: `${s.y26}`,
    })),
  ];
  rows.splice(8, 0, { id: 'R2026-03', name: 'Dashboard support', count: '132' });
  rows.splice(3, 0, { id: 'R2026-99', name: 'Cloud support', count: '—' });
  return rows;
})();

export const LEARNING_SLIPS_ALLOWED = 2;

const TICKET_FIGURES =
  /\b(158|132|111|76|75|122|96|84|70|58|48|36|15|6|17|552|430|57(\.1)?|28\.4)\b/g;

export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

export function writingRules({ min, max, names, pattern, figures }: WritingCriteria) {
  const named = new RegExp(pattern, 'i');
  const figureCount = (text: string) =>
    figures
      ? figures.filter((figure) => text.includes(figure)).length
      : (text.match(TICKET_FIGURES) ?? []).length;
  return [
    {
      label: `${min}–${max} words`,
      passes: (t: string) => countWords(t) >= min && countWords(t) <= max,
    },
    { label: names, passes: (t: string) => named.test(t) },
    { label: 'Two verified figures', passes: (t: string) => figureCount(t) >= 2 },
    {
      label: 'Comparison language',
      passes: (t: string) =>
        /whereas|in contrast|compared with|than|however|largest|highest|most/i.test(t),
    },
    {
      label: 'A limit of the evidence',
      passes: (t: string) => /(do(es)? not|cannot|can't|don't)\b|unknown|limitation/i.test(t),
    },
    {
      label: 'Cautious next step',
      passes: (t: string) => /\b(may|might|could|would|should|suggest)\b/i.test(t),
    },
    {
      label: 'No unsupported causes',
      passes: (t: string) =>
        t.length > 0 && !/\b(because|caused|proves?|due to|exploded)\b/i.test(t),
    },
  ];
}

export function starsFor(right: number, graded: number) {
  const accuracy = graded ? Math.round((right / graded) * 100) : 100;
  return { accuracy, stars: accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1 };
}

export const xpGain = (retry: boolean, streak: number) =>
  retry ? 5 : 10 + Math.min(streak - 1, 5) * 2;

const word = z.string().max(400);
const small = z.number().int().min(-1).max(1000);

export const LearningResponseSchema = z.object({
  choice: small.optional(),
  value: z.number().min(-1_000_000).max(1_000_000).optional(),
  numbers: z.array(small).max(40).optional(),
  items: z.array(word).max(40).optional(),
  pairs: z
    .array(z.tuple([word, word]))
    .max(20)
    .optional(),
  text: z.string().max(6000).optional(),
  slips: z.number().int().min(0).max(1000).optional(),
});

export type LearningResponse = z.infer<typeof LearningResponseSchema>;

export interface LearningVerdict {
  ok: boolean;
  note: string;
  reveal?: string[];
}

export interface LearningTry {
  correct: boolean;
  kind?: 'missing' | 'twin';
}
