import { cn } from '@/shared/lib';
import type { LineSeries } from '../../model/types';
import { KeyList } from './KeyList';
import { AXIS_CLASS, CHART_CLASS, GRID_CLASS, TITLE_CLASS, toneStroke, VALUE_CLASS } from './tones';

interface LineChartProps {
  title: string;
  labels: string[];
  series: LineSeries[];
  max: number;
  threshold?: number;
}

export function LineChart({ title, labels, series, max, threshold }: LineChartProps) {
  const x = (i: number) => 74 + (i * 522) / (labels.length - 1);
  const y = (value: number) => 250 - (value / max) * 190;
  return (
    <figure className="flex flex-col gap-2">
      <svg
        viewBox="0 0 620 300"
        role="img"
        aria-label={`${title}: ${series
          .map(
            (line) => `${line.name} ${line.values.map((v, i) => `${labels[i]} ${v}`).join(', ')}`,
          )
          .join('; ')}`}
        className={CHART_CLASS}
      >
        <text x={20} y={26} className={TITLE_CLASS}>
          {title}
        </text>
        {[0, 1, 2, 3, 4].map((i) => {
          const value = (max * i) / 4;
          return (
            <g key={i}>
              <line x1={52} x2={600} y1={y(value)} y2={y(value)} className={GRID_CLASS} />
              <text x={42} y={y(value) + 4} textAnchor="end" className={AXIS_CLASS}>
                {Number(value.toFixed(1))}
              </text>
            </g>
          );
        })}
        {labels.map((label, i) => (
          <text key={label} x={x(i)} y={276} textAnchor="middle" className={AXIS_CLASS}>
            {label}
          </text>
        ))}
        {threshold === undefined ? null : (
          <line
            x1={52}
            x2={600}
            y1={y(threshold)}
            y2={y(threshold)}
            strokeDasharray="6 6"
            className="stroke-state-error"
          />
        )}
        {series.map((line) => (
          <g key={line.name}>
            <polyline
              points={line.values.map((value, i) => `${x(i)},${y(value)}`).join(' ')}
              fill="none"
              strokeWidth={3}
              strokeLinejoin="round"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={1}
              className={cn('motion-safe:animate-learn-draw', toneStroke(line.tone))}
            />
            {line.values.map((value, i) => (
              <g key={labels[i]}>
                <circle
                  cx={x(i)}
                  cy={y(value)}
                  r={4}
                  strokeWidth={2.5}
                  className={cn('fill-bg-surface', toneStroke(line.tone))}
                >
                  <title>{`${line.name}, ${labels[i]}: ${value}`}</title>
                </circle>
                {series.length === 1 ? (
                  <text x={x(i)} y={y(value) - 11} textAnchor="middle" className={VALUE_CLASS}>
                    {value}
                  </text>
                ) : null}
              </g>
            ))}
          </g>
        ))}
      </svg>
      {series.length > 1 ? (
        <KeyList items={series.map(({ name, tone }) => ({ name, tone }))} />
      ) : null}
    </figure>
  );
}
