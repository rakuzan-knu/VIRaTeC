import { useEffect } from 'react';
import type { LessonStep } from '@/entities/learning';
import type { StepProps } from '../../model/types';

export function LessonBody({ step, onAnswer }: StepProps<LessonStep>) {
  useEffect(() => {
    onAnswer({ response: {} });
  }, [onAnswer]);

  return (
    <ul className="flex flex-col gap-3">
      {step.points.map(([head, body], i) => (
        <li
          key={head}
          className="rounded-card border border-border-default bg-bg-card p-4 motion-safe:animate-learn-rise"
          style={{ animationDelay: `${0.15 + i * 0.1}s` }}
        >
          <h3 className="text-control-lg font-medium text-text-primary">{head}</h3>
          <p className="mt-1 text-control-md text-text-muted">{body}</p>
        </li>
      ))}
    </ul>
  );
}
