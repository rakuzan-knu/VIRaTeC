export const TONE_FILL = [
  'fill-chart-cyan',
  'fill-chart-lime',
  'fill-chart-amber',
  'fill-chart-pink',
  'fill-chart-violet',
  'fill-chart-blue',
] as const;

export const TONE_STROKE = [
  'stroke-chart-cyan',
  'stroke-chart-lime',
  'stroke-chart-amber',
  'stroke-chart-pink',
  'stroke-chart-violet',
  'stroke-chart-blue',
] as const;

export const TONE_BG = [
  'bg-chart-cyan',
  'bg-chart-lime',
  'bg-chart-amber',
  'bg-chart-pink',
  'bg-chart-violet',
  'bg-chart-blue',
] as const;

export const YEAR_FIRST_TONE = 5;
export const YEAR_SECOND_TONE = 1;

export const toneFill = (tone = 0) => TONE_FILL[tone] ?? TONE_FILL[0];
export const toneStroke = (tone = 0) => TONE_STROKE[tone] ?? TONE_STROKE[0];
export const toneBg = (tone = 0) => TONE_BG[tone] ?? TONE_BG[0];

export const CHART_CLASS = 'h-auto w-full select-none';
export const TITLE_CLASS = 'fill-text-primary text-[17px] font-medium @max-md/chart:text-[24px]';
export const AXIS_CLASS = 'fill-text-muted text-[13px] @max-md/chart:text-[19px]';
export const VALUE_CLASS = 'fill-text-primary text-[14px] font-semibold @max-md/chart:text-[20px]';
export const GRID_CLASS = 'stroke-white/10';
