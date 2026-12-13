import { LEARNING_SERVICES } from '@viratec/contracts';

const CHANGE = LEARNING_SERVICES.map((s) => s.y26 - s.y25);
const TOTAL = 552;
const BANDS = [
  { from: 0.25, to: 0.29 },
  { from: 0.21, to: 0.25 },
  { from: 0.2, to: 0.23 },
];

const at = (pick: number[], index: number) => pick[index] ?? -1;
const tickets = (index: number) => LEARNING_SERVICES[index]?.y26 ?? 0;

export const CLAIM_TRUTHS: ((pick: number[]) => boolean)[] = [
  (pick) => CHANGE[at(pick, 0)] === (at(pick, 1) ? Math.min(...CHANGE) : Math.max(...CHANGE)),
  (pick) =>
    at(pick, 0) !== at(pick, 2) &&
    tickets(at(pick, 0)) > tickets(at(pick, 2)) === (at(pick, 1) === 0),
  (pick) => {
    const band = BANDS[at(pick, 1)];
    const part = tickets(at(pick, 0)) / TOTAL;
    return band !== undefined && part > band.from && part < band.to;
  },
];
