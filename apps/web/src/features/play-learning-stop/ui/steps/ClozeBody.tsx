import { Fragment, useState } from 'react';
import type { ClozeStep } from '@/entities/learning';
import { cn } from '@/shared/lib';
import { learningSound } from '../../lib/sound';
import { shuffle } from '../../lib/shuffle';
import type { StepProps } from '../../model/types';
import { PickButton } from '../PickButton';

interface ClozeBodyProps extends StepProps<ClozeStep> {
  reveal?: string[];
}

export function ClozeBody({ step, locked, onAnswer, reveal }: ClozeBodyProps) {
  const [words] = useState(() => shuffle(step.options));
  const [filled, setFilled] = useState<(number | null)[]>(() =>
    Array.from({ length: step.gaps }, () => null),
  );

  const commit = (next: (number | null)[]) => {
    setFilled(next);
    learningSound.tap();
    if (next.includes(null)) return onAnswer(null);
    onAnswer({ response: { items: next.map((word) => words[word ?? -1] ?? '') } });
  };

  const fill = (word: number) => {
    const slot = filled.indexOf(null);
    if (slot >= 0) commit(filled.map((value, i) => (i === slot ? word : value)));
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-control-lg leading-10 text-text-primary">
        {step.text.split('___').map((part, i) => {
          const word = filled[i];
          return (
            <Fragment key={i}>
              {part}
              {i < step.gaps ? (
                <button
                  type="button"
                  disabled={locked || word === null || word === undefined}
                  onClick={() => commit(filled.map((value, k) => (k === i ? null : value)))}
                  className={cn(
                    'mx-1 inline-block min-h-8 min-w-24 cursor-pointer rounded-md border border-dashed border-border-strong px-2 align-baseline focus-visible:outline-2 focus-visible:outline-border-focus disabled:cursor-default',
                    typeof word === 'number' && 'border-solid bg-bg-tag-cyan',
                    reveal &&
                      (words[word ?? -1] === reveal[i]
                        ? 'border-brand-lime bg-bg-tag-lime'
                        : 'border-state-error'),
                  )}
                >
                  {typeof word === 'number' ? (
                    words[word]
                  ) : (
                    <span className="sr-only">{i + 1}</span>
                  )}
                </button>
              ) : null}
            </Fragment>
          );
        })}
      </p>
      <ul className="flex flex-wrap gap-2">
        {words.map((word, i) => (
          <li key={`${word}-${i}`}>
            <PickButton disabled={locked || filled.includes(i)} onClick={() => fill(i)}>
              {word}
            </PickButton>
          </li>
        ))}
      </ul>
    </div>
  );
}
