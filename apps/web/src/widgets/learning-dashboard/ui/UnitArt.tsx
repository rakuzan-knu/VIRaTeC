import type { ReactNode } from 'react';
import { cn } from '@/shared/lib';

const LINE = { fill: 'none', stroke: 'currentColor', pathLength: 1, strokeDasharray: 1 } as const;
const DRAW = 'motion-safe:animate-learn-draw';
const BARS = [38, 62, 50, 76, 44];
const DOTS = [
  [30, 76],
  [44, 66],
  [54, 70],
  [66, 54],
  [80, 58],
  [90, 42],
  [104, 46],
  [116, 30],
  [132, 22],
];

const ART: ReactNode[] = [
  <g key="writing">
    <rect x="42" y="14" width="76" height="74" rx="10" fill="currentColor" opacity=".16" />
    <path {...LINE} className={DRAW} d="M56 32h48M56 46h48M56 60h30" strokeWidth="5" />
    <path {...LINE} className={DRAW} d="M92 80l30-32 10 9-30 32-13 4z" strokeWidth="4" />
  </g>,
  <g key="bars" fill="currentColor">
    {BARS.map((height, i) => (
      <rect
        key={height}
        x={24 + i * 24}
        y={88 - height}
        width="15"
        height={height}
        rx="5"
        opacity={i === 3 ? 1 : 0.45}
      />
    ))}
  </g>,
  <g key="pie" fill="none" stroke="currentColor" strokeWidth="20">
    <circle cx="80" cy="50" r="28" opacity=".22" />
    <circle
      cx="80"
      cy="50"
      r="28"
      pathLength="100"
      strokeDasharray="38 100"
      transform="rotate(-90 80 50)"
    />
  </g>,
  <g key="line">
    <path d="M20 86h122" stroke="currentColor" opacity=".25" strokeWidth="2" />
    <path {...LINE} className={DRAW} d="M22 72l24-14 22 8 24-30 22 10 28-28" strokeWidth="5" />
  </g>,
  <g key="scatter" fill="currentColor">
    {DOTS.map(([x, y]) => (
      <circle key={x} cx={x} cy={y} r="4.5" />
    ))}
  </g>,
  <g key="map">
    <path d="M26 26l34-12 40 14 34-12v60l-34 12-40-14-34 12z" fill="currentColor" opacity=".16" />
    <path {...LINE} className={DRAW} d="M60 14v60M100 28v60" strokeWidth="2.5" />
    <path
      d="M80 28c10 0 17 7 17 16 0 12-17 28-17 28S63 56 63 44c0-9 7-16 17-16z"
      fill="currentColor"
    />
    <circle cx="80" cy="44" r="6" className="fill-bg-surface" />
  </g>,
  <g key="table">
    <rect x="26" y="18" width="108" height="66" rx="10" fill="currentColor" opacity=".14" />
    <rect x="26" y="18" width="108" height="17" rx="8" fill="currentColor" opacity=".75" />
    <path {...LINE} className={DRAW} d="M26 52h108M26 68h108M62 35v49M98 35v49" strokeWidth="2" />
    <rect x="66" y="55" width="28" height="10" rx="3" fill="currentColor" />
  </g>,
  <g key="dashboard" fill="currentColor">
    <rect x="26" y="18" width="50" height="30" rx="8" opacity=".75" />
    <rect x="84" y="18" width="50" height="66" rx="8" opacity=".22" />
    <rect x="26" y="54" width="50" height="30" rx="8" opacity=".38" />
    <path {...LINE} className={DRAW} d="M92 68l10-14 10 7 14-22" strokeWidth="4" />
  </g>,
  <g key="story">
    <path d="M60 18h40v22a20 20 0 0 1-40 0z" fill="currentColor" />
    <path
      {...LINE}
      className={DRAW}
      d="M60 26H46c0 14 6 20 16 21M100 26h14c0 14-6 20-16 21M80 60v14M64 84h32"
      strokeWidth="5"
    />
  </g>,
];

const UNIT_TONES = [
  'text-chart-violet',
  'text-chart-lime',
  'text-chart-amber',
  'text-chart-cyan',
  'text-chart-violet',
  'text-chart-cyan',
  'text-chart-amber',
  'text-chart-pink',
  'text-chart-amber',
];

export function UnitArt({ unit, className }: { unit: number; className?: string }) {
  return (
    <svg viewBox="0 0 160 100" aria-hidden="true" className={cn(UNIT_TONES[unit], className)}>
      {ART[unit]}
    </svg>
  );
}
