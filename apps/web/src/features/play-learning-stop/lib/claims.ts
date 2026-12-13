import { SERVICES } from '@/entities/learning';

const NAMES = SERVICES.map((s) => s.name);
const CHANGE = SERVICES.map((s) => s.y26 - s.y25);
const BANDS = ['just over one quarter', 'just under one quarter', 'just over one fifth'];

interface Claim {
  sentence: (pick: number[]) => string;
  lit: (pick: number[]) => number[];
}

const at = (pick: number[], index: number) => pick[index] ?? -1;
const name = (index: number) => NAMES[index] ?? '___';
const tickets = (index: number) => SERVICES[index]?.y26 ?? 0;

const growth: Claim = {
  sentence: (pick) => {
    const service = at(pick, 0);
    const verb = ['grew the most', 'grew the least'][at(pick, 1)] ?? '___';
    return `${name(service)} ${verb}${service < 0 ? '' : `, up ${CHANGE[service]} tickets`}.`;
  },
  lit: (pick) => [at(pick, 0)],
};

const comparison: Claim = {
  sentence: (pick) => {
    const first = at(pick, 0);
    const second = at(pick, 2);
    const verb = ['outpaced', 'lagged behind'][at(pick, 1)] ?? '___';
    const gap = first < 0 || second < 0 ? '___' : Math.abs(tickets(first) - tickets(second));
    return `In 2026, ${name(first)} ${verb} ${NAMES[second]?.toLowerCase() ?? '___'} by ${gap} tickets.`;
  },
  lit: (pick) => [at(pick, 0), at(pick, 2)],
};

const share: Claim = {
  sentence: (pick) =>
    `${name(at(pick, 0))} accounted for ${BANDS[at(pick, 1)] ?? '___'} of 2026 tickets.`,
  lit: (pick) => [at(pick, 0)],
};

export const CLAIMS = [growth, comparison, share];
