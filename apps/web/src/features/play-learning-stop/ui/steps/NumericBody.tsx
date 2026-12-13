import { useState } from 'react';
import type { NumericStep } from '@/entities/learning';
import { Input } from '@/shared/ui/Input';
import { usePlayMessages } from '../../model/messages';
import type { StepProps } from '../../model/types';

export function NumericBody({ step, locked, onAnswer }: StepProps<NumericStep>) {
  const t = usePlayMessages();
  const [value, setValue] = useState('');

  const type = (raw: string) => {
    const next = raw
      .replace(',', '.')
      .replace(/[^0-9.]/g, '')
      .slice(0, 6);
    setValue(next);
    const number = Number(next);
    onAnswer(next === '' || Number.isNaN(number) ? null : { response: { value: number } });
  };

  return (
    <Input
      label={t.yourAnswer}
      helperText={step.unit}
      value={value}
      onChange={(event) => type(event.target.value)}
      readOnly={locked}
      inputMode="decimal"
      autoComplete="off"
      autoFocus
    />
  );
}
