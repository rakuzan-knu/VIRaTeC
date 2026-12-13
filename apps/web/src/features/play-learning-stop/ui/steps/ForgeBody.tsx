import { useState } from 'react';
import { BarChart, SERVICES, type ChartGroup, type LabStep } from '@/entities/learning';
import { learningSound } from '../../lib/sound';
import type { StepProps } from '../../model/types';
import { PickButton } from '../PickButton';

const SLOTS = [
  { key: 'x', title: 'Categories', values: ['Campus', 'Owner', 'Service'] },
  { key: 'y', title: 'Values', values: ['RecordID', 'Ticket_count', 'Survey_score'] },
  { key: 'by', title: 'Compare by', values: ['Priority', 'Year', 'Nothing'] },
] as const;

type Picks = Partial<Record<(typeof SLOTS)[number]['key'], string>>;

function preview({ x, y, by }: Required<Picks>): ChartGroup[] {
  const labels =
    x === 'Service'
      ? SERVICES.map((s) => String(s.short))
      : x === 'Campus'
        ? ['Main']
        : ['Data', 'SQL', 'BI', 'Writing', 'Methods'];
  return labels.map((label, i) => {
    const service = SERVICES[i] ?? SERVICES[0];
    if (y === 'Survey_score') return { label, a: [4, 4.1, 4.2, 0, 4.4][i] ?? 0 };
    if (y === 'RecordID') return { label, a: i + 1 };
    const a = x === 'Campus' ? 430 : service.y25;
    const b = x === 'Campus' ? 552 : service.y26;
    return by === 'Year' ? { label, a, b } : { label, a: a + b };
  });
}

export function ForgeBody({ locked, onAnswer }: StepProps<LabStep>) {
  const [picks, setPicks] = useState<Picks>({});
  const { x, y, by } = picks;
  const complete = x && y && by ? { x, y, by } : null;

  const pick = (key: keyof Picks, value: string) => {
    const next = { ...picks, [key]: value };
    setPicks(next);
    learningSound.tap();
    const { x: nx, y: ny, by: nby } = next;
    if (nx && ny && nby) onAnswer({ response: { items: [nx, ny, nby] } });
  };

  return (
    <div className="flex flex-col gap-3">
      {complete ? (
        <BarChart
          key={`${x}-${y}-${by}`}
          groups={preview(complete)}
          options={{ title: `${y} by ${x}${by === 'Nothing' ? '' : ` and ${by}`}` }}
        />
      ) : (
        <p className="rounded-card border border-dashed border-border-strong p-8 text-center text-text-subtle">
          Load all three slots to forge your chart
        </p>
      )}
      {SLOTS.map((slot) => (
        <fieldset key={slot.key} className="flex flex-wrap items-center gap-2">
          <legend className="mb-1 text-label text-text-muted">{slot.title}</legend>
          {slot.values.map((value) => (
            <PickButton
              key={value}
              pressed={picks[slot.key] === value}
              disabled={locked}
              onClick={() => pick(slot.key, value)}
            >
              {value}
            </PickButton>
          ))}
        </fieldset>
      ))}
    </div>
  );
}
