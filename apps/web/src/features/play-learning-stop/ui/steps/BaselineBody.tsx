import { useEffect, useState } from 'react';
import { BarChart, SERVICES, type LabStep } from '@/entities/learning';
import { cn } from '@/shared/lib';
import { usePlayMessages } from '../../model/messages';
import type { StepProps } from '../../model/types';

const GROUPS = SERVICES.map((s) => ({ label: s.short, a: s.y26 }));
const START = 60;
export function BaselineBody({ locked, onAnswer }: StepProps<LabStep>) {
  const t = usePlayMessages();
  const [min, setMin] = useState(START);
  const seen = (158 - min) / (75 - min);

  useEffect(() => {
    onAnswer({ response: { value: START } });
  }, [onAnswer]);

  return (
    <div className="flex flex-col gap-3">
      <BarChart groups={GROUPS} options={{ min, max: 170, title: '2026 support tickets' }} />
      <output
        className={cn(
          'rounded-control border border-border-default px-3 py-2 text-control-md text-text-primary',
          min > 0 && 'border-state-error',
        )}
      >
        Data prep looks {seen.toFixed(1)}× Methods · real ratio {(158 / 75).toFixed(1)}×
      </output>
      <label className="flex items-center gap-3 text-label text-text-muted">
        <span>{t.baseline}</span>
        <input
          type="range"
          min={0}
          max={70}
          value={min}
          disabled={locked}
          onChange={(event) => {
            const next = Number(event.target.value);
            setMin(next);
            onAnswer({ response: { value: next } });
          }}
          className="h-8 flex-1 cursor-pointer accent-brand-lime"
        />
        <b className="w-8 text-right text-text-primary">{min}</b>
      </label>
    </div>
  );
}
