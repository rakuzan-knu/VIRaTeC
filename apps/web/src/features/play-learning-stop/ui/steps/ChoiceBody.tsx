import { useEffect, useState } from 'react';
import type { ChoiceStep } from '@/entities/learning';
import { learningSound } from '../../lib/sound';
import { shuffle } from '../../lib/shuffle';
import type { StepProps } from '../../model/types';
import { PickButton } from '../PickButton';

export function ChoiceBody({ step, locked, onAnswer }: StepProps<ChoiceStep>) {
  const [order] = useState(() => shuffle(step.options.map((_, i) => i)));
  const [picked, setPicked] = useState<number | null>(null);

  const choose = (index: number) => {
    setPicked(index);
    learningSound.tap();
    onAnswer({ response: { items: [step.options[index] ?? ''] } });
  };

  useEffect(() => {
    if (locked) return;
    const press = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const index = order[Number(event.key) - 1];
      if (index === undefined) return;
      event.preventDefault();
      setPicked(index);
      onAnswer({ response: { items: [step.options[index] ?? ''] } });
    };
    document.addEventListener('keydown', press);
    return () => document.removeEventListener('keydown', press);
  }, [locked, order, step, onAnswer]);

  return (
    <ol className="flex flex-col gap-2">
      {order.map((index, position) => (
        <li key={index}>
          <PickButton
            pressed={picked === index}
            onClick={() => choose(index)}
            disabled={locked && picked !== index}
            className="flex w-full items-center gap-3"
          >
            <kbd
              aria-hidden="true"
              className="grid size-6 shrink-0 place-items-center rounded-md border border-border-default text-caption text-text-subtle"
            >
              {position + 1}
            </kbd>
            <span>{step.options[index]}</span>
          </PickButton>
        </li>
      ))}
    </ol>
  );
}
