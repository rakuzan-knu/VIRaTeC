import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import {
  AXIS_CLASS,
  BAR_BASE,
  BAR_HEIGHT,
  BAR_WIDTH,
  barGeometry,
  CHART_CLASS,
  ChartFrame,
  SERVICES,
  VALUE_CLASS,
  YearLegend,
  type LabStep,
} from '@/entities/learning';
import { cn } from '@/shared/lib';
import { usePlayMessages } from '../../model/messages';
import type { StepProps } from '../../model/types';

const MAX = 180;
const GROUPS = SERVICES.map((s) => ({ label: s.short, a: s.y25, b: 0 }));

export function PredictBody({ locked, onAnswer }: StepProps<LabStep>) {
  const t = usePlayMessages();
  const [guesses, setGuesses] = useState<number[]>(() => SERVICES.map((s) => s.y25));
  const geometry = barGeometry(GROUPS, { max: MAX });

  const set = (index: number, value: number) => {
    if (locked) return;
    const next = guesses.map((guess, i) =>
      i === index ? Math.round(Math.max(0, Math.min(MAX, value))) : guess,
    );
    setGuesses(next);
    onAnswer({ response: { numbers: next } });
  };

  const drag = (event: PointerEvent<SVGSVGElement>) => {
    const matrix = event.currentTarget.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const index = GROUPS.findIndex((_, i) => {
      const x = geometry.center(i) + 2;
      return point.x >= x - 30 && point.x <= x + geometry.width + 16;
    });
    if (index >= 0) set(index, (BAR_BASE - point.y) / geometry.scale);
  };

  const step = (event: KeyboardEvent, index: number) => {
    const delta = event.key === 'ArrowUp' ? 5 : event.key === 'ArrowDown' ? -5 : 0;
    if (!delta) return;
    event.preventDefault();
    set(index, (guesses[index] ?? 0) + delta);
  };

  return (
    <div className="flex flex-col gap-2">
      <svg
        viewBox={`0 0 ${BAR_WIDTH} ${BAR_HEIGHT}`}
        className={cn(CHART_CLASS, 'touch-none')}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag(event);
        }}
        onPointerMove={(event) => {
          if (event.buttons) drag(event);
        }}
      >
        <ChartFrame geometry={geometry} options={{}} />
        {SERVICES.map((service, i) => {
          const center = geometry.center(i);
          const x = center + 2;
          const guess = guesses[i] ?? 0;
          const height = geometry.height(guess);
          const before = geometry.height(service.y25);
          const real = geometry.height(service.y26);
          return (
            <g key={service.name}>
              <rect
                x={center - geometry.width - 2}
                y={BAR_BASE - before}
                width={geometry.width}
                height={before}
                rx={7}
                className="fill-chart-blue"
              />
              {locked ? (
                <rect
                  x={x}
                  y={BAR_BASE - real}
                  width={geometry.width}
                  height={real}
                  rx={7}
                  className="origin-bottom fill-chart-lime [transform-box:fill-box] motion-safe:animate-learn-grow"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ) : (
                <g>
                  <rect
                    x={x}
                    y={BAR_BASE - height}
                    width={geometry.width}
                    height={height}
                    rx={7}
                    strokeDasharray="5 4"
                    className="fill-chart-lime/15 stroke-chart-lime"
                  />
                  <circle
                    cx={x + geometry.width / 2}
                    cy={BAR_BASE - height}
                    r={13}
                    role="slider"
                    tabIndex={0}
                    aria-label={t.guessFor(service.name)}
                    aria-valuemin={0}
                    aria-valuemax={MAX}
                    aria-valuenow={guess}
                    onKeyDown={(event) => step(event, i)}
                    className="cursor-ns-resize fill-chart-lime focus-visible:stroke-white focus-visible:stroke-[4px]"
                  />
                </g>
              )}
              <text
                x={x + geometry.width / 2}
                y={BAR_BASE - (locked ? real : height) - (locked ? 8 : 20)}
                textAnchor="middle"
                className={VALUE_CLASS}
              >
                {locked ? service.y26 : guess}
              </text>
              <text x={center} y={BAR_HEIGHT - 20} textAnchor="middle" className={AXIS_CLASS}>
                {service.short}
              </text>
            </g>
          );
        })}
      </svg>
      <YearLegend />
    </div>
  );
}
