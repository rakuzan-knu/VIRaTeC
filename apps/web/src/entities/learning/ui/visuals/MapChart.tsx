import { cn } from '@/shared/lib';
import { COUNTRIES, OUTLINES } from '../../config/mapData';
import type { MapMeasure } from '../../model/types';
import { AXIS_CLASS, CHART_CLASS, TITLE_CLASS, VALUE_CLASS } from './tones';

interface MapChartProps {
  title: string;
  measure: MapMeasure;
}

export function MapChart({ title, measure }: MapChartProps) {
  const max = Math.max(...COUNTRIES.map((country) => country[measure]));
  return (
    <svg
      viewBox="110 98 370 388"
      role="img"
      aria-label={`${title}: ${COUNTRIES.map((c) => `${c.name} ${c[measure]}`).join(', ')}`}
      className={cn(CHART_CLASS, 'max-h-[52vh]')}
    >
      {OUTLINES.map((outline) => (
        <path
          key={outline.d.slice(0, 40)}
          d={outline.d}
          className={cn('stroke-white/20', outline.data ? 'fill-white/10' : 'fill-white/[0.03]')}
        />
      ))}
      {COUNTRIES.map((country, i) => {
        const radius = 11 + Math.sqrt(country[measure] / max) * 13;
        const above = country.name === 'Netherlands';
        return (
          <g key={country.name}>
            <circle
              cx={country.x}
              cy={country.y}
              r={radius}
              className="origin-center fill-chart-cyan/35 stroke-chart-cyan [transform-box:fill-box] motion-safe:animate-learn-pop"
              style={{ animationDelay: `${0.1 + i * 0.07}s` }}
            >
              <title>{`${country.name}: ${country[measure]}`}</title>
            </circle>
            <text
              x={country.x}
              y={country.y + 4}
              textAnchor="middle"
              className={cn(VALUE_CLASS, 'text-[11px]')}
            >
              {country[measure]}
            </text>
            <text
              x={country.x}
              y={above ? country.y - radius - 5 : country.y + radius + 12}
              textAnchor="middle"
              className={cn(AXIS_CLASS, 'text-[10px]')}
            >
              {country.name}
            </text>
          </g>
        );
      })}
      <text x={124} y={122} className={cn(TITLE_CLASS, 'text-[13px]')}>
        {title}
      </text>
    </svg>
  );
}
