import { useState } from 'react';
import type { LabStep } from '@/entities/learning';
import { LEARNING_SCANNER_ROWS } from '@viratec/contracts';
import { cn } from '@/shared/lib';
import { learningSound } from '../../lib/sound';
import { usePlayMessages } from '../../model/messages';
import type { TriedStepProps } from '../../model/types';
import { PickButton } from '../PickButton';
import { TriesCounter } from './TriesCounter';

export function ScannerBody({ locked, onAnswer, onTry, ...props }: TriedStepProps<LabStep>) {
  const t = usePlayMessages();
  const [found, setFound] = useState<number[]>([]);
  const [slips, setSlips] = useState(props.slips);
  const [hint, setHint] = useState('');
  const [checking, setChecking] = useState(false);

  const scan = async (id: string, index: number) => {
    setChecking(true);
    const outcome = await onTry({ choice: index, numbers: found });
    setChecking(false);
    if (!outcome) return;
    if (!outcome.correct) {
      learningSound.bad();
      setSlips(slips + 1);
      return setHint(`${id} is valid: complete and unique.`);
    }
    learningSound.good();
    setHint(
      outcome.kind === 'twin'
        ? 'Duplicate: the same record ID would be counted twice.'
        : 'Missing count: empty is not zero.',
    );
    const next = [...found, index];
    setFound(next);
    if (next.length === 2) onAnswer({ response: { slips, numbers: next } });
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-control-md font-semibold text-text-primary">{t.intruders(found.length)}</p>
      <TriesCounter count={slips} />
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {LEARNING_SCANNER_ROWS.map((row, i) => {
          const gone = found.includes(i);
          return (
            <li key={i} className="flex">
              <PickButton
                disabled={locked || checking || gone}
                onClick={() => void scan(row.id, i)}
                className={cn(
                  'flex w-full flex-col gap-0.5',
                  gone && 'border-dashed border-state-error line-through',
                )}
              >
                <small className="text-caption text-text-subtle">{row.id}</small>
                <span className="text-label">{row.name}</span>
                <b className="text-control-lg">{row.count}</b>
              </PickButton>
            </li>
          );
        })}
      </ul>
      <p className="text-label text-text-muted" aria-live="polite">
        {hint}
      </p>
    </div>
  );
}
