import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { VisualView, type LearningText } from '@/entities/learning';
import { cn, useBodyScrollLock } from '@/shared/lib';
import { Button } from '@/shared/ui/Button';
import { learningSound } from '../lib/sound';
import { usePlayMessages } from '../model/messages';
import { useStopRun, type StopRunOptions } from '../model/useStopRun';
import { GuideBox } from './GuideBox';
import { RunSummary } from './RunSummary';
import { StepView } from './StepView';

export interface StopRunnerProps extends StopRunOptions {
  title: string;
  texts: LearningText[];
  onClose: () => void;
  onFinish: (result: { stop: number; stars: number } | null) => void;
}

const ICON_BUTTON =
  'grid size-10 shrink-0 cursor-pointer place-items-center rounded-control border border-border-default text-text-muted hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus';

export function StopRunner({ title, texts, onClose, onFinish, ...options }: StopRunnerProps) {
  const t = usePlayMessages();
  const state = useStopRun(options);
  const { run, question, verdict, answer, finished, retry } = state;
  const [muted, setMuted] = useState(() => learningSound.isMuted());
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  useBodyScrollLock(true);

  useEffect(() => {
    const node = dialog.current;
    if (node && !node.open) node.showModal();
  }, []);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [run.position, run.attempt]);

  useEffect(() => {
    if (finished) learningSound.win();
  }, [finished]);

  const step = question?.step;
  const lesson = step?.kind === 'lesson';
  const finish = () => {
    const result = state.complete();
    onFinish(result);
  };
  const label = finished
    ? options.stop === null
      ? t.finishPractice
      : t.claimStop
    : verdict
      ? t.next
      : lesson
        ? state.upcoming && state.upcoming.kind !== 'lesson'
          ? t.gotItTest
          : t.gotItNext
        : step?.kind === 'predict'
          ? t.lockGuess
          : step?.kind === 'claim'
            ? t.sayIt
            : step?.kind === 'write'
              ? t.send
              : t.check;
  const visual = step && step.visuals.length > 0;

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-viratec-bg p-0 text-text-primary backdrop:bg-viratec-backdrop"
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (finished) return finish();
          state.submit();
        }}
        className="flex h-full flex-col"
      >
        <div className="flex items-center gap-3 border-b border-border-default px-4 py-3">
          <button type="button" onClick={onClose} aria-label={t.close} className={ICON_BUTTON}>
            <X aria-hidden="true" className="size-5" />
          </button>
          <div
            role="progressbar"
            aria-label={t.progress}
            aria-valuemin={0}
            aria-valuemax={state.total}
            aria-valuenow={Math.min(run.position, state.total)}
            className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10"
          >
            <div
              className="h-full rounded-full bg-brand-lime transition-[width] duration-500"
              style={{ width: `${(Math.min(run.position, state.total) / state.total) * 100}%` }}
            />
          </div>
          <p aria-live="polite" className="min-w-0 text-label font-semibold text-chart-amber">
            {run.streak > 1 && !finished ? t.combo(run.streak) : ''}
          </p>
          <button
            type="button"
            onClick={() => setMuted(learningSound.toggle())}
            aria-label={muted ? t.soundOff : t.soundOn}
            className={ICON_BUTTON}
          >
            {muted ? (
              <VolumeX aria-hidden="true" className="size-5" />
            ) : (
              <Volume2 aria-hidden="true" className="size-5" />
            )}
          </button>
        </div>

        <div
          ref={scroller}
          role="region"
          aria-label={title}
          tabIndex={0}
          className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-border-focus"
        >
          {finished ? (
            <div className="mx-auto max-w-xl">
              <RunSummary
                title={title}
                stars={state.summary.stars}
                xp={state.summary.xp}
                accuracy={state.summary.accuracy}
                streak={state.summary.streak}
                seconds={state.summary.seconds}
              />
            </div>
          ) : step ? (
            <div
              key={`${run.attempt}-${run.position}`}
              className={cn(
                'mx-auto flex flex-col gap-4 motion-safe:animate-learn-rise',
                visual ? 'max-w-5xl' : 'max-w-2xl',
              )}
            >
              {run.resumed ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-brand-cyan/40 bg-bg-tag-cyan px-4 py-3 text-label">
                  <span>{t.resumed(run.position + 1, state.total)}</span>
                  <button
                    type="button"
                    onClick={state.startOver}
                    className="min-h-6 cursor-pointer font-semibold text-brand-cyan underline underline-offset-4"
                  >
                    {t.startOver}
                  </button>
                </div>
              ) : null}
              <p className="text-caption font-semibold text-text-subtle">
                {lesson ? t.lessonMode : t.testMode}
              </p>
              <header>
                <p className="text-label font-semibold text-brand-cyan">
                  {retry ? t.secondChance : t.kinds[step.kind]}
                </p>
                <h2 className="mt-1 font-display text-2xl font-medium text-balance">
                  {step.prompt}
                </h2>
              </header>
              <div className={cn(visual && 'grid items-start gap-5 lg:grid-cols-2')}>
                {visual ? (
                  <div className="flex min-w-0 flex-col gap-2">
                    {step.visuals.map((item, i) => (
                      <VisualView key={i} visual={item} />
                    ))}
                  </div>
                ) : null}
                <div className="flex min-w-0 flex-col gap-4">
                  {step.guide ? <GuideBox guide={step.guide} initiallyOpen={retry} /> : null}
                  <StepView
                    step={step}
                    locked={verdict !== null}
                    onAnswer={state.setAnswer}
                    savedText={texts.find((text) => text.stepId === step.id)?.body ?? ''}
                    onText={(body) => state.saveText(step.id, body)}
                    slips={run.slips}
                    reveal={verdict?.reveal}
                    onTry={state.tryStep}
                  />
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div
          className={cn(
            'border-t border-border-default px-4 py-3',
            verdict?.ok === true && 'border-brand-lime bg-bg-tag-lime',
            verdict?.ok === false && 'border-state-error bg-state-error/10',
          )}
        >
          <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div role="status" className="min-w-0 max-h-[30vh] overflow-y-auto">
              {state.problem ? (
                <p className="text-label text-state-error">{state.problem}</p>
              ) : null}
              {verdict && !finished ? (
                <>
                  <p className="text-control-lg font-semibold">
                    {verdict.ok ? t.praise[run.graded % t.praise.length] : t.notYet}
                  </p>
                  <p className="text-label text-text-muted">{verdict.note}</p>
                  {!verdict.ok && step?.guide ? (
                    <ol className="mt-1 list-decimal pl-5 text-label text-text-muted">
                      {step.guide.how.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ol>
                  ) : null}
                </>
              ) : null}
            </div>
            <Button
              type="submit"
              label={label}
              disabled={state.checking || (!finished && !verdict && !answer)}
              className="shrink-0 sm:ml-auto"
            />
          </div>
        </div>
      </form>
    </dialog>
  );
}
