import { useState } from 'react';
import { ArrowLeft, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LEARNING_UNITS, type UnitProgress } from '@/entities/learning';
import { learningSound } from '@/features/play-learning-stop';
import { ROUTES } from '@/shared/config/routes';
import { useWorldMessages } from '../model/messages';

interface WorldBarProps {
  progress: UnitProgress;
  onReset: (() => void) | null;
}

const ICON =
  'grid size-10 shrink-0 cursor-pointer place-items-center rounded-control border border-border-default bg-bg-surface/80 text-text-muted hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus';

export function WorldBar({ progress, onReset }: WorldBarProps) {
  const t = useWorldMessages();
  const [muted, setMuted] = useState(() => learningSound.isMuted());
  const stars = progress.stars.reduce((sum, value) => sum + value, 0);
  return (
    <header className="absolute inset-x-0 top-0 z-20 flex items-center gap-2 px-3 py-3 lg:px-5">
      <Link to={ROUTES.LEARNING} aria-label={t.back} className={ICON}>
        <ArrowLeft aria-hidden="true" className="size-5" />
      </Link>
      <h1 className="min-w-0 flex-1">
        <span className="block text-caption text-text-subtle">{t.unit(progress.index)}</span>
        <span lang="en" className="block truncate font-display text-control-lg font-medium">
          {LEARNING_UNITS[progress.index]?.title}
        </span>
      </h1>
      <p className="shrink-0 text-label text-text-muted">
        ★ {stars}/{progress.total * 3} · {progress.xp} XP
      </p>
      <button
        type="button"
        aria-label={muted ? t.soundOn : t.soundOff}
        onClick={() => setMuted(learningSound.toggle())}
        className={ICON}
      >
        {muted ? (
          <VolumeX aria-hidden="true" className="size-5" />
        ) : (
          <Volume2 aria-hidden="true" className="size-5" />
        )}
      </button>
      {onReset ? (
        <button type="button" aria-label={t.reset} onClick={onReset} className={ICON}>
          <RotateCcw aria-hidden="true" className="size-5" />
        </button>
      ) : null}
    </header>
  );
}
