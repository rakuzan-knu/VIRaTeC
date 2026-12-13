import type { CSSProperties } from 'react';
import type { LearningStop } from '@/entities/learning';
import { cn } from '@/shared/lib';
import { useWorldMessages } from '../model/messages';

interface StopRailProps {
  stops: LearningStop[];
  stars: number[];
  selected: number;
  unlocked: number;
  refused: number | null;
  onSelect: (index: number) => void;
}

export function StopRail({ stops, stars, selected, unlocked, refused, onSelect }: StopRailProps) {
  const t = useWorldMessages();
  return (
    <nav
      aria-label={t.stops}
      className="absolute inset-x-0 top-16 z-10 lg:inset-x-auto lg:top-1/2 lg:left-5 lg:-translate-y-1/2"
    >
      <ol className="flex flex-wrap justify-center gap-2 px-3 lg:flex-col lg:px-0">
        {stops.map((stop, index) => (
          <li key={stop.title}>
            <button
              type="button"
              aria-label={t.stopName(index + 1, stop.title, index > unlocked)}
              aria-current={index === selected ? 'step' : undefined}
              aria-disabled={index > unlocked}
              onClick={() => onSelect(index)}
              style={{ '--stop': `#${stop.color.toString(16).padStart(6, '0')}` } as CSSProperties}
              className="group flex cursor-pointer items-center gap-3 rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
            >
              <span
                className={cn(
                  'grid size-9 place-items-center rounded-control border-2 border-(--stop) bg-bg-surface text-label font-semibold text-text-primary transition-transform lg:size-11',
                  stars[index] ? 'bg-(--stop) text-viratec-bg' : null,
                  index === selected && 'scale-115 ring-4 ring-white/25',
                  index > unlocked && 'border-white/20 text-white/40',
                  index === refused && 'motion-safe:animate-learn-shake',
                )}
              >
                {index + 1}
              </span>
              <span
                aria-hidden="true"
                lang="en"
                className="pointer-events-none hidden rounded-control bg-bg-surface px-3 py-1.5 text-label whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 lg:block"
              >
                {stop.title}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
