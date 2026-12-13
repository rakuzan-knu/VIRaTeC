export { LEARNING_UNITS } from './config/catalog';
export { loadUnitContent } from './lib/content';
export {
  allUnitProgress,
  dayStreak,
  EMPTY_STATE,
  LEVELS,
  levelOf,
  localDay,
  unitProgress,
  type UnitProgress,
  type UnitStatus,
} from './lib/progress';
export {
  learningKeys,
  useLearningMutations,
  useLearningState,
  useLearningTexts,
} from './model/queries';
export type * from './model/types';
export { BarChart } from './ui/visuals/BarChart';
export { ChartFrame } from './ui/visuals/ChartFrame';
export { BAR_BASE, BAR_HEIGHT, BAR_WIDTH, barGeometry } from './ui/visuals/barGeometry';
export * from './ui/visuals/tones';
export { VisualView } from './ui/visuals/VisualView';
export { YearLegend } from './ui/visuals/YearLegend';
export { SERVICES, yearGroups } from './config/services';
export type { LearningState, LearningText } from '@viratec/contracts';
export { useUnitContent } from './model/content';
export { useCertificate, useMyCertificate } from './model/certificate';
