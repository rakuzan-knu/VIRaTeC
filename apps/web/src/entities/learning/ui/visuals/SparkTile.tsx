import { cn } from '@/shared/lib';
import type { TileItem } from '../../model/types';
import { AXIS_CLASS, CHART_CLASS, TITLE_CLASS, toneFill, toneStroke, VALUE_CLASS } from './tones';

export function SparkTile({ title, labels, values, tone, threshold }: TileItem) {
  const max = Math.max(...values, threshold ?? 0) * 1.08;
  const min = Math.min(...values, threshold ?? Infinity) * 0.8;
  const x = (i: number) => 24 + (i * 252) / (values.length - 1);
  const y = (value: number) => 118 - ((value - min) / (max - min)) * 62;
  const last = values.length - 1;
  return (
    <svg
      viewBox="0 0 300 150"
      role="img"
      aria-label={`${title}: ${values.map((v, i) => `${labels[i]} ${v}`).join(', ')}`}
      className={cn(CHART_CLASS, 'rounded-control border border-border-default bg-bg-card')}
    >
      <text x={14} y={24} className={TITLE_CLASS}>
        {title}
      </text>
      {threshold === undefined ? null : (
        <g>
          <line
            x1={14}
            x2={286}
            y1={y(threshold)}
            y2={y(threshold)}
            strokeDasharray="5 5"
            className="stroke-state-error"
          />
          <text
            x={14}
            y={y(threshold) + ((values[0] ?? 0) < threshold ? -5 : 15)}
            className={AXIS_CLASS}
          >
            limit {threshold}
          </text>
        </g>
      )}
      <polyline
        points={values.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
        fill="none"
        strokeWidth={3}
        strokeLinejoin="round"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        className={cn('motion-safe:animate-learn-draw', toneStroke(tone))}
      />
      {values.map((value, i) => (
        <g key={labels[i]}>
          <circle cx={x(i)} cy={y(value)} r={3.5} className={toneFill(tone)} />
          <text x={x(i)} y={140} textAnchor="middle" className={AXIS_CLASS}>
            {labels[i]}
          </text>
        </g>
      ))}
      {[0, last].map((i) => (
        <text
          key={i}
          x={x(i)}
          y={y(values[i] ?? 0) - 9}
          textAnchor="middle"
          className={VALUE_CLASS}
        >
          {values[i]}
        </text>
      ))}
    </svg>
  );
}
