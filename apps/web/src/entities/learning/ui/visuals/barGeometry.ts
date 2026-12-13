import type { BarsOptions, ChartGroup } from '../../model/types';

export const BAR_WIDTH = 620;
export const BAR_HEIGHT = 320;
export const BAR_BASE = 272;
export const BAR_SPAN = 220;

export function barGeometry(groups: ChartGroup[], options: BarsOptions) {
  const highest = Math.max(...groups.flatMap((group) => [group.a, group.b ?? 0]));
  const max = options.max ?? Math.ceil((highest * 1.12) / 10) * 10;
  const min = options.min ?? 0;
  const scale = BAR_SPAN / (max - min);
  const slot = (BAR_WIDTH - 46) / groups.length;
  const double = groups.some((group) => group.b !== undefined);
  const width = Math.min(double ? 36 : 56, slot * (double ? 0.36 : 0.56));
  return {
    max,
    min,
    scale,
    width,
    double,
    height: (value: number) => Math.max(0, (value - min) * scale),
    center: (index: number) => 46 + slot * index + slot / 2,
    ticks: [0, 1, 2, 3, 4].map((i) => ({
      y: BAR_BASE - (i / 4) * BAR_SPAN,
      label: Math.round(min + ((max - min) * i) / 4),
    })),
  };
}

export type BarGeometry = ReturnType<typeof barGeometry>;
