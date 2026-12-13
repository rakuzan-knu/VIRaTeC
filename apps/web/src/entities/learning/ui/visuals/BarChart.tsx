import { cn } from '@/shared/lib';
import type { BarsOptions, ChartGroup } from '../../model/types';
import { Bar } from './Bar';
import { BAR_HEIGHT, BAR_WIDTH, barGeometry } from './barGeometry';
import { ChartFrame } from './ChartFrame';
import { AXIS_CLASS, CHART_CLASS, YEAR_FIRST_TONE, YEAR_SECOND_TONE } from './tones';

interface BarChartProps {
  groups: ChartGroup[];
  options?: BarsOptions;
  lit?: number[];
  className?: string;
}

export function BarChart({ groups, options = {}, lit = [], className }: BarChartProps) {
  const geometry = barGeometry(groups, options);
  const { width, double } = geometry;
  const showValue = options.values !== false;
  return (
    <svg
      viewBox={`0 0 ${BAR_WIDTH} ${BAR_HEIGHT}`}
      role="img"
      aria-label={`${options.title ?? 'Bar chart'}: ${groups
        .map(
          (group) => `${group.label} ${group.a}${group.b === undefined ? '' : ` and ${group.b}`}`,
        )
        .join(', ')}`}
      className={cn(CHART_CLASS, className)}
    >
      <ChartFrame geometry={geometry} options={options} />
      {groups.map((group, i) => {
        const center = geometry.center(i);
        return (
          <g
            key={group.label}
            className={cn(
              'transition-opacity duration-300',
              lit.length > 0 && !lit.includes(i) && 'opacity-15',
            )}
          >
            <Bar
              x={center + (double ? -width - 2 : -width / 2)}
              width={width}
              height={geometry.height(group.a)}
              value={group.a}
              tone={group.b === undefined ? YEAR_SECOND_TONE : YEAR_FIRST_TONE}
              showValue={showValue}
              delay={0.1 + i * 0.07}
            />
            {group.b === undefined ? null : (
              <Bar
                x={center + 2}
                width={width}
                height={geometry.height(group.b)}
                value={group.b}
                tone={YEAR_SECOND_TONE}
                showValue={showValue}
                delay={0.1 + i * 0.07}
              />
            )}
            <text x={center} y={BAR_HEIGHT - 20} textAnchor="middle" className={AXIS_CLASS}>
              {group.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
