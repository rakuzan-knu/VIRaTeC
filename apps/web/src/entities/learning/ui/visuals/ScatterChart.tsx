import { cn } from '@/shared/lib';
import type { ScatterPoint } from '../../model/types';
import { AXIS_CLASS, CHART_CLASS, GRID_CLASS, TITLE_CLASS, toneFill } from './tones';

interface ScatterChartProps {
  title: string;
  xLabel: string;
  points: ScatterPoint[];
  xRange: number[];
  yMax: number;
}

export function ScatterChart({ title, xLabel, points, xRange, yMax }: ScatterChartProps) {
  const [from = 0, to = 1] = xRange;
  const x = (value: number) => 56 + ((value - from) / (to - from)) * 544;
  const y = (value: number) => 270 - (value / yMax) * 214;
  return (
    <svg
      viewBox="0 0 620 330"
      role="img"
      aria-label={`${title}: ${points.map((p) => `${p.label} ${p.x}, ${p.y}`).join('; ')}`}
      className={CHART_CLASS}
    >
      <text x={20} y={26} className={TITLE_CLASS}>
        {title}
      </text>
      {[0, 1, 2, 3, 4].map((i) => {
        const value = (yMax * i) / 4;
        const across = from + ((to - from) * i) / 4;
        return (
          <g key={i}>
            <line x1={56} x2={600} y1={y(value)} y2={y(value)} className={GRID_CLASS} />
            <text x={46} y={y(value) + 4} textAnchor="end" className={AXIS_CLASS}>
              {Number(value.toFixed(1))}
            </text>
            <text x={x(across)} y={290} textAnchor="middle" className={AXIS_CLASS}>
              {Math.round(across)}
            </text>
          </g>
        );
      })}
      <text x={328} y={318} textAnchor="middle" className={AXIS_CLASS}>
        {xLabel}
      </text>
      {points.map((point, i) => (
        <g key={`${point.label}-${point.x}-${point.y}-${i}`}>
          <circle
            cx={x(point.x)}
            cy={y(point.y)}
            r={7}
            className={cn(
              'origin-center [transform-box:fill-box] motion-safe:animate-learn-pop',
              toneFill(point.tone),
            )}
            style={{ animationDelay: `${0.1 + i * 0.04}s` }}
          >
            <title>{`${point.label}: ${point.x}, ${point.y}`}</title>
          </circle>
          {point.label ? (
            <text x={x(point.x)} y={y(point.y) - 12} textAnchor="middle" className={AXIS_CLASS}>
              {point.label}
            </text>
          ) : null}
        </g>
      ))}
    </svg>
  );
}
