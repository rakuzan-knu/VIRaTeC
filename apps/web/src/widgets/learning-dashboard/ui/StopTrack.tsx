import { cn } from '@/shared/lib';

interface StopTrackProps {
  stars: number[];
  next: number;
}

export function StopTrack({ stars, next }: StopTrackProps) {
  return (
    <span aria-hidden="true" className="flex gap-1">
      {stars.map((value, i) => (
        <span
          key={i}
          className={cn(
            'h-1.5 flex-1 rounded-full bg-white/10',
            value > 0 && 'bg-brand-lime',
            value === 3 && 'bg-chart-amber',
            !value && i === next && 'bg-white/45',
          )}
        />
      ))}
    </span>
  );
}
