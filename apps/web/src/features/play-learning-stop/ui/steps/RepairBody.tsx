import { useState } from 'react';
import { BarChart, SERVICES, type ChartGroup, type LabStep } from '@/entities/learning';
import { cn } from '@/shared/lib';
import { learningSound } from '../../lib/sound';
import type { StepProps } from '../../model/types';
import { PickButton } from '../PickButton';

const FIXES = [
  'Start the axis at zero',
  'Write a headline with a finding',
  'Add 3D effects',
  'Use full category names',
  'State the unit',
  'State the year',
  'Add a TOTAL bar',
];

export function RepairBody({ locked, onAnswer }: StepProps<LabStep>) {
  const [applied, setApplied] = useState<number[]>([]);
  const on = (i: number) => applied.includes(i);

  const groups: ChartGroup[] = SERVICES.map((s, i) => ({
    label: on(3) ? s.short : `C${i + 1}`,
    a: s.y26,
  }));
  if (on(6)) groups.push({ label: 'TOTAL', a: 552 });

  const toggle = (index: number) => {
    const next = on(index) ? applied.filter((i) => i !== index) : [...applied, index];
    setApplied(next);
    learningSound.tap();
    onAnswer({ response: { numbers: next } });
  };

  return (
    <div className="flex flex-col gap-3">
      <BarChart
        groups={groups}
        options={{
          min: on(0) ? 0 : 60,
          title: `${on(1) ? 'Data preparation leads support demand' : 'A Chart'}${on(5) ? ', 2026' : ''}`,
          unit: on(4) ? 'Number of tickets' : '',
        }}
        className={cn(on(2) && '[transform:perspective(600px)_rotateX(26deg)_skewY(-5deg)]')}
      />
      <ul className="flex flex-wrap gap-2">
        {FIXES.map((fix, i) => (
          <li key={fix}>
            <PickButton pressed={on(i)} disabled={locked} onClick={() => toggle(i)}>
              {fix}
            </PickButton>
          </li>
        ))}
      </ul>
    </div>
  );
}
