import { cn } from '@/shared/lib';
import { usePlayMessages } from '../../model/messages';

export function TriesCounter({ count }: { count: number }) {
  const t = usePlayMessages();

  return (
    <p
      role="status"
      className={cn('text-label', count > 2 ? 'text-state-error' : 'text-text-subtle')}
    >
      {t.wrongTries(count)}
    </p>
  );
}
