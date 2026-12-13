import type { LabStep } from '@/entities/learning';
import { cn } from '@/shared/lib';
import { Button } from '@/shared/ui/Button';
import { usePlayMessages } from '../../model/messages';
import type { StepProps } from '../../model/types';
import { RECORD_SECONDS, useRecorder } from '../../model/useRecorder';

const PLAN = [
  { end: 10, text: 'Who needs to know, and why?' },
  { end: 25, text: 'Main finding and first key figure' },
  { end: 40, text: 'The strongest comparison' },
  { end: 50, text: 'The boundary of the evidence' },
  { end: 60, text: 'One realistic next step' },
];

export function SpeakBody({ locked, onAnswer }: StepProps<LabStep>) {
  const t = usePlayMessages();
  const finish = () => onAnswer({ response: {} });
  const { elapsed, running, url, blocked, start, stop } = useRecorder(finish);
  const current = running ? PLAN.findIndex((part) => elapsed <= part.end) : -1;
  const cue = blocked
    ? t.noMicrophone
    : running
      ? (PLAN[current]?.text ?? t.done)
      : elapsed
        ? t.done
        : t.ready;

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-center">
        <b className="block font-display text-6xl font-medium text-text-primary tabular-nums">
          {RECORD_SECONDS - elapsed}
        </b>
        <span className="text-label text-text-subtle">{t.seconds}</span>
      </p>
      <p aria-live="polite" className="text-center text-control-lg text-text-primary">
        {cue}
      </p>
      <Button
        label={running ? t.stop : elapsed ? t.recordAgain : t.record}
        variant="secondary"
        disabled={locked}
        onClick={() => void (running ? stop() : start())}
      />
      {url ? <audio controls src={url} aria-label={t.yourRecording} className="w-full" /> : null}
      <p className="text-center text-caption text-text-subtle">{t.notStored}</p>
      <button
        type="button"
        onClick={finish}
        disabled={locked}
        className="min-h-6 cursor-pointer text-label text-brand-cyan underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-border-focus"
      >
        {t.practised}
      </button>
      <ol className="flex w-full flex-col gap-1.5">
        {PLAN.map((part, i) => (
          <li
            key={part.end}
            className={cn(
              'flex items-baseline gap-3 rounded-control border border-border-default px-3 py-2 text-label text-text-muted',
              i === current && 'border-brand-cyan bg-bg-tag-cyan text-text-primary',
            )}
          >
            <small className="w-14 shrink-0 text-caption text-text-subtle">
              {PLAN[i - 1]?.end ?? 0}–{part.end}s
            </small>
            {part.text}
          </li>
        ))}
      </ol>
    </div>
  );
}
