import { cn } from '@/shared/lib';
import { toneBg } from './tones';

interface KeyListProps {
  items: { name: string; tone: number }[];
  note?: string;
}

export function KeyList({ items, note }: KeyListProps) {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-label text-text-muted">
      {items.map((item) => (
        <span key={item.name} className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className={cn('size-2.5 rounded-[3px]', toneBg(item.tone))} />
          {item.name}
        </span>
      ))}
      {note ? <span>{note}</span> : null}
    </p>
  );
}
