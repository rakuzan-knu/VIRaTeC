import { useEffect, useRef, useState } from 'react';
import type { WriteStep } from '@/entities/learning';
import { countWords, writingRules } from '@viratec/contracts';
import { cn } from '@/shared/lib';
import { Textarea } from '@/shared/ui/Textarea';
import { usePlayMessages } from '../../model/messages';
import type { StepProps } from '../../model/types';

interface WriteBodyProps extends StepProps<WriteStep> {
  initial: string;
  onDraft: (body: string) => void;
}

const DRAFT_DELAY_MS = 800;
const MIN_WORDS = 30;

export function WriteBody({ step, locked, onAnswer, initial, onDraft }: WriteBodyProps) {
  const t = usePlayMessages();
  const [text, setText] = useState(initial);
  const rules = writingRules(step);
  const pending = useRef<string | null>(null);
  const save = useRef(onDraft);

  useEffect(() => {
    save.current = onDraft;
  });

  useEffect(() => {
    if (countWords(text) < MIN_WORDS) return onAnswer(null);
    onAnswer({
      response: { text },
      onVerdict: () => {
        save.current(text);
        pending.current = null;
      },
    });
  }, [text, onAnswer]);

  useEffect(() => {
    if (pending.current === null) return;
    const timer = window.setTimeout(() => {
      save.current(text);
      pending.current = null;
    }, DRAFT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [text]);

  useEffect(
    () => () => {
      if (pending.current !== null) save.current(pending.current);
    },
    [],
  );

  return (
    <div className="flex flex-col gap-3">
      <Textarea
        label={t.yourStory}
        helperText={t.words(countWords(text))}
        placeholder={step.placeholder}
        rows={7}
        maxLength={6000}
        value={text}
        readOnly={locked}
        onChange={(event) => {
          pending.current = event.target.value;
          setText(event.target.value);
        }}
      />
      <ul className="grid gap-1.5 sm:grid-cols-2">
        {rules.map((rule) => {
          const ok = rule.passes(text);
          return (
            <li
              key={rule.label}
              className={cn(
                'flex items-center gap-2 rounded-control border border-border-default px-3 py-2 text-label text-text-subtle',
                ok && 'border-brand-lime bg-bg-tag-lime text-text-primary',
              )}
            >
              <span aria-hidden="true">{ok ? '✓' : '○'}</span>
              {rule.label}
              <span className="sr-only">{ok ? '✓' : '✗'}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
