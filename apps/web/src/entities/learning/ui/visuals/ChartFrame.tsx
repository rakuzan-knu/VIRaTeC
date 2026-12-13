import type { BarsOptions } from '../../model/types';
import { BAR_WIDTH, type BarGeometry } from './barGeometry';
import { AXIS_CLASS, GRID_CLASS, TITLE_CLASS } from './tones';

interface ChartFrameProps {
  geometry: BarGeometry;
  options: BarsOptions;
}

export function ChartFrame({ geometry, options }: ChartFrameProps) {
  return (
    <g>
      {options.title ? (
        <text x={36} y={22} className={TITLE_CLASS}>
          {options.title}
        </text>
      ) : null}
      {options.unit ? (
        <text x={36} y={45} className={AXIS_CLASS}>
          {options.unit}
        </text>
      ) : null}
      {geometry.ticks.map((tick) => (
        <g key={tick.y}>
          <line x1={36} x2={BAR_WIDTH} y1={tick.y} y2={tick.y} className={GRID_CLASS} />
          <text x={30} y={tick.y + 4} textAnchor="end" className={AXIS_CLASS}>
            {tick.label}
          </text>
        </g>
      ))}
    </g>
  );
}
