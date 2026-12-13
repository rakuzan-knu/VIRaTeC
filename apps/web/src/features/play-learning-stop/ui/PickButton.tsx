import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/shared/lib';

interface PickButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  pressed?: boolean;
}

export function PickButton({ pressed, className, children, ...props }: PickButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        'min-h-11 cursor-pointer rounded-control border border-border-default bg-bg-card px-4 py-2 text-left text-control-md text-text-primary transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus disabled:cursor-default disabled:opacity-50',
        pressed && 'border-brand-cyan bg-bg-tag-cyan',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
