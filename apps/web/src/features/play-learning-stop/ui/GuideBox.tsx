import { useState } from 'react';
import type { StepGuide } from '@/entities/learning';
import { usePlayMessages } from '../model/messages';

interface GuideBoxProps {
  guide: StepGuide;
  initiallyOpen: boolean;
}

export function GuideBox({ guide, initiallyOpen }: GuideBoxProps) {
  const t = usePlayMessages();
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <div className="rounded-card border border-border-default bg-bg-card p-4">
      <p className="text-control-md text-text-primary">
        <b>{t.whatToDo}</b> <span lang="en">{guide.todo}</span>
      </p>
      <p lang="uk" className="mt-1 text-label text-text-muted">
        {guide.uk}
      </p>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="mt-2 min-h-6 cursor-pointer text-label font-semibold text-brand-cyan focus-visible:outline-2 focus-visible:outline-border-focus"
      >
        {open ? t.hideHow : t.showHow}
      </button>
      {open ? (
        <ol className="mt-2 list-decimal pl-5 text-label text-text-muted">
          {guide.how.map((line) => (
            <li key={line} className="motion-safe:animate-learn-rise">
              {line}
            </li>
          ))}
        </ol>
      ) : null}
      {guide.words.length ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {guide.words.map(([en, uk]) => (
            <li key={en} className="rounded-full bg-white/5 px-3 py-1 text-caption text-text-muted">
              <b className="text-text-primary">{en}</b> <span lang="uk">{uk}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
