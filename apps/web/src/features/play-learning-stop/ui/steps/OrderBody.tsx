import { useState } from 'react';
import type { OrderStep } from '@/entities/learning';
import { learningSound } from '../../lib/sound';
import { shuffle } from '../../lib/shuffle';
import type { StepProps } from '../../model/types';
import { PickButton } from '../PickButton';

export function OrderBody({ step, locked, onAnswer }: StepProps<OrderStep>) {
  const [bank] = useState(() => shuffle(step.pieces.map((_, i) => i)));
  const [answer, setAnswer] = useState<number[]>([]);

  const commit = (next: number[]) => {
    setAnswer(next);
    learningSound.tap();
    if (next.length < step.pieces.length) return onAnswer(null);
    onAnswer({ response: { items: next.map((i) => step.pieces[i] ?? '') } });
  };

  return (
    <div className="flex flex-col gap-3">
      <ol className="flex min-h-16 flex-wrap gap-2 rounded-card border border-dashed border-border-strong p-3">
        {answer.map((index) => (
          <li key={index}>
            <PickButton
              disabled={locked}
              onClick={() => commit(answer.filter((i) => i !== index))}
              className="motion-safe:animate-learn-pop"
            >
              {step.pieces[index]}
            </PickButton>
          </li>
        ))}
      </ol>
      <ul className="flex flex-wrap gap-2">
        {bank
          .filter((index) => !answer.includes(index))
          .map((index) => (
            <li key={index}>
              <PickButton disabled={locked} onClick={() => commit([...answer, index])}>
                {step.pieces[index]}
              </PickButton>
            </li>
          ))}
      </ul>
    </div>
  );
}
