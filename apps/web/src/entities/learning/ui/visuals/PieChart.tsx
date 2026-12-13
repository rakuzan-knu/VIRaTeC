import { AXIS_CLASS, CHART_CLASS, TITLE_CLASS, toneFill, toneStroke, VALUE_CLASS } from './tones';

interface PieChartProps {
  title: string;
  names: string[];
  values: number[];
  unit: string;
}

export function PieChart({ title, names, values, unit }: PieChartProps) {
  const total = values.reduce((sum, value) => sum + value, 0);
  const shares = values.map((value) => value / total);
  return (
    <svg
      viewBox="0 0 620 320"
      role="img"
      aria-label={`${title}: ${names.map((name, i) => `${name} €${values[i]}k`).join(', ')}`}
      className={CHART_CLASS}
    >
      <text x={20} y={26} className={TITLE_CLASS}>
        {title}
      </text>
      {shares.map((share, i) => {
        const turn = shares.slice(0, i).reduce((sum, part) => sum + part, 0);
        const y = 72 + i * 50;
        return (
          <g key={names[i]}>
            <circle
              cx={180}
              cy={178}
              r={92}
              fill="none"
              strokeWidth={46}
              pathLength={100}
              strokeDasharray={`${share * 100 - 0.6} 100`}
              transform={`rotate(${turn * 360 - 90} 180 178)`}
              className={toneStroke(i)}
            />
            <circle cx={342} cy={y - 5} r={6} className={toneFill(i)} />
            <text x={358} y={y} className={AXIS_CLASS}>
              {names[i]}
            </text>
            <text x={600} y={y} textAnchor="end" className={VALUE_CLASS}>
              {Math.round(share * 100)}%
            </text>
            <text x={358} y={y + 22} className={AXIS_CLASS}>
              €{values[i]}k
            </text>
          </g>
        );
      })}
      <text
        x={180}
        y={176}
        textAnchor="middle"
        className="fill-text-primary text-[26px] font-semibold"
      >
        €{total}k
      </text>
      <text x={180} y={198} textAnchor="middle" className={AXIS_CLASS}>
        {unit}
      </text>
    </svg>
  );
}
