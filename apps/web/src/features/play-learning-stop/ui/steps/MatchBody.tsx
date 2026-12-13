import { useState } from 'react';
import type { MatchStep } from '@/entities/learning';
import { cn } from '@/shared/lib';
import { learningSound } from '../../lib/sound';
import { shuffle } from '../../lib/shuffle';
import type { TriedStepProps } from '../../model/types';
import { PickButton } from '../PickButton';
import { TriesCounter } from './TriesCounter';

interface Selection {
  side: number;
  index: number;
}

export function MatchBody({ step, locked, onAnswer, onTry, ...props }: TriedStepProps<MatchStep>) {
  const [columns] = useState(() => [
    shuffle(step.left.map((_, i) => i)),
    shuffle(step.right.map((_, i) => i)),
  ]);
  const [selected, setSelected] = useState<Selection | null>(null);
  const [solved, setSolved] = useState<Selection[][]>([]);
  const [miss, setMiss] = useState<number[]>([]);
  const [slips, setSlips] = useState(props.slips);
  const [checking, setChecking] = useState(false);
  const sides = [step.left, step.right];
  const textOf = (side: number, index: number) => sides[side]?.[index] ?? '';
  const isSolved = (side: number, index: number) =>
    solved.some((pair) => pair.some((item) => item.side === side && item.index === index));

  const tap = async (side: number, index: number) => {
    setMiss([]);
    if (!selected || selected.side === side) {
      learningSound.tap();
      return setSelected({ side, index });
    }
    const pair = [selected, { side, index }].sort((a, b) => a.side - b.side);
    setSelected(null);
    setChecking(true);
    const outcome = await onTry({
      pairs: [[textOf(0, pair[0]?.index ?? -1), textOf(1, pair[1]?.index ?? -1)]],
    });
    setChecking(false);
    if (!outcome) return;
    if (!outcome.correct) {
      learningSound.bad();
      setSlips(slips + 1);
      return setMiss([side * 100 + index, selected.side * 100 + selected.index]);
    }
    learningSound.good();
    const done = [...solved, pair];
    setSolved(done);
    if (done.length === step.left.length)
      onAnswer({
        response: {
          slips,
          pairs: done.map(([left, right]) => [
            textOf(0, left?.index ?? -1),
            textOf(1, right?.index ?? -1),
          ]),
        },
      });
  };

  return (
    <div className="flex flex-col gap-2">
      <TriesCounter count={slips} />
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {columns.map((column, side) => (
          <ul key={side} className="flex flex-col gap-2">
            {column.map((index) => (
              <li key={index} className="flex flex-1">
                <PickButton
                  pressed={selected?.side === side && selected.index === index}
                  disabled={locked || checking || isSolved(side, index)}
                  onClick={() => void tap(side, index)}
                  className={cn(
                    'w-full',
                    isSolved(side, index) && 'border-brand-lime bg-bg-tag-lime',
                    miss.includes(side * 100 + index) &&
                      'border-state-error motion-safe:animate-learn-shake',
                  )}
                >
                  {textOf(side, index)}
                </PickButton>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
