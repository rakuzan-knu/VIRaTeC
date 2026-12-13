import { cn } from '@/shared/lib';
import { BAR_BASE } from './barGeometry';
import { toneFill, VALUE_CLASS } from './tones';

interface BarProps {
  x: number;
  width: number;
  height: number;
  value: number;
  tone: number;
  showValue: boolean;
  delay: number;
}

export function Bar({ x, width, height, value, tone, showValue, delay }: BarProps) {
  return (
    <g>
      <rect
        x={x}
        y={BAR_BASE - height}
        width={width}
        height={height}
        rx={7}
        className={cn(
          'origin-bottom [transform-box:fill-box] motion-safe:animate-learn-grow',
          toneFill(tone),
        )}
        style={{ animationDelay: `${delay}s` }}
      />
      {value && showValue ? (
        <text
          x={x + width / 2}
          y={BAR_BASE - height - 8}
          textAnchor="middle"
          className={VALUE_CLASS}
        >
          {value}
        </text>
      ) : null}
    </g>
  );
}
