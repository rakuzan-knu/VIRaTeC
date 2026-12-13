import { KeyList } from './KeyList';
import { YEAR_FIRST_TONE, YEAR_SECOND_TONE } from './tones';

const YEARS = [
  { name: '2025', tone: YEAR_FIRST_TONE },
  { name: '2026', tone: YEAR_SECOND_TONE },
];

export function YearLegend() {
  return <KeyList items={YEARS} note="tickets · fictional training data" />;
}
