import { useState } from 'react';
import { BarChart, yearGroups, YearLegend, type ClaimStep } from '@/entities/learning';
import { CLAIMS } from '../../lib/claims';
import { learningSound } from '../../lib/sound';
import type { StepProps } from '../../model/types';
import { PickButton } from '../PickButton';

interface ClaimBodyProps extends StepProps<ClaimStep> {
  onSentence: (sentence: string) => void;
}

export function ClaimBody({ step, locked, onAnswer, onSentence }: ClaimBodyProps) {
  const [picks, setPicks] = useState<number[]>(() => step.fields.map(() => -1));
  const claim = CLAIMS[step.claim] ?? CLAIMS[0];

  const pick = (field: number, option: number) => {
    const next = picks.map((value, i) => (i === field ? option : value));
    setPicks(next);
    learningSound.tap();
    if (!claim || next.some((value) => value < 0)) return onAnswer(null);
    onAnswer({
      response: { numbers: next },
      onVerdict: ({ ok }) => {
        if (ok) onSentence(claim.sentence(next));
      },
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <BarChart groups={yearGroups()} lit={claim?.lit(picks).filter((i) => i >= 0)} />
      <YearLegend />
      <p
        aria-live="polite"
        className="rounded-control border border-chart-amber/40 bg-chart-amber/10 px-4 py-3 text-control-lg text-text-primary"
      >
        {claim?.sentence(picks)}
      </p>
      {step.fields.map((field, f) => (
        <fieldset key={field.title} className="flex flex-wrap gap-2">
          <legend className="mb-1 text-label text-text-muted">{field.title}</legend>
          {field.options.map((label, i) => (
            <PickButton
              key={label}
              pressed={picks[f] === i}
              disabled={locked}
              onClick={() => pick(f, i)}
            >
              {label}
            </PickButton>
          ))}
        </fieldset>
      ))}
    </div>
  );
}
