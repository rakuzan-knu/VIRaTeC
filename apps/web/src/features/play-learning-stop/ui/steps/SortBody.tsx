import { useState } from 'react';
import type { SortStep } from '@/entities/learning';
import { cn } from '@/shared/lib';
import { learningSound } from '../../lib/sound';
import { shuffle } from '../../lib/shuffle';
import { usePlayMessages } from '../../model/messages';
import type { StepProps } from '../../model/types';
import { PickButton } from '../PickButton';

interface Card {
  text: string;
  index: number;
}

export function SortBody({ step, locked, onAnswer }: StepProps<SortStep>) {
  const t = usePlayMessages();
  const [queue] = useState<Card[]>(() =>
    shuffle(step.cards.map((text, index) => ({ text, index }))),
  );
  const [placed, setPlaced] = useState<number[]>([]);
  const next = queue[placed.length];

  const commit = (boxes: number[]) => {
    setPlaced(boxes);
    learningSound.tap();
    if (boxes.length < queue.length) return onAnswer(null);
    const numbers = queue.map(() => -1);
    queue.forEach((card, i) => {
      numbers[card.index] = boxes[i] ?? -1;
    });
    onAnswer({ response: { numbers } });
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-label text-text-muted" aria-live="polite">
        {next ? t.cardOf(placed.length + 1, queue.length) : t.allPlaced}
      </p>
      {next ? (
        <p
          key={next.text}
          draggable
          onDragStart={(event) => event.dataTransfer.setData('text/plain', next.text)}
          className="cursor-grab rounded-card border border-border-strong bg-bg-surface p-5 text-center text-control-lg text-text-primary motion-safe:animate-learn-pop"
        >
          {next.text}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {queue.map((card, i) => (
            <li key={card.text}>
              <PickButton
                onClick={() =>
                  commit(placed.map((box, k) => (k === i ? (box + 1) % step.buckets.length : box)))
                }
                disabled={locked}
                className="flex w-full flex-wrap items-center justify-between gap-2"
              >
                <span>{card.text}</span>
                <b
                  className={cn(
                    'rounded-full bg-bg-tag-cyan px-3 py-1 text-caption text-brand-cyan',
                    placed[i] === 1 && 'bg-bg-tag-lime text-brand-lime-text',
                    placed[i] === 2 && 'bg-white/10 text-text-primary',
                  )}
                >
                  {step.buckets[placed[i] ?? 0]}
                </b>
              </PickButton>
            </li>
          ))}
        </ul>
      )}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-2">
        {step.buckets.map((name, i) => (
          <PickButton
            key={name}
            disabled={!next || locked}
            onClick={() => commit([...placed, i])}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              if (next) commit([...placed, i]);
            }}
            className="flex min-h-16 items-center justify-between gap-2 border-dashed"
          >
            <span className="font-semibold">{name}</span>
            <span className="text-text-subtle">{placed.filter((box) => box === i).length}</span>
          </PickButton>
        ))}
      </div>
    </div>
  );
}
