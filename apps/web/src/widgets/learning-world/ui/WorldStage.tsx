import { useState } from 'react';
import { useLearningMutations, useLearningTexts, type LearningState } from '@/entities/learning';
import { useUserId } from '@/entities/session';
import { TextsDialog } from '@/features/edit-learning-texts';
import { StopRunner, usePlayMessages } from '@/features/play-learning-stop';
import { useWorldMessages } from '../model/messages';
import { useUnitJourney } from '../model/useUnitJourney';
import { FinaleDialog } from './FinaleDialog';
import { ResetDialog } from './ResetDialog';
import { StopDock } from './StopDock';
import { StopRail } from './StopRail';
import { WorldBar } from './WorldBar';

interface WorldStageProps {
  unit: number;
  state: LearningState;
  signedIn: boolean;
  onReset: () => void;
}

export function WorldStage({ unit, state, signedIn, onReset }: WorldStageProps) {
  const t = useWorldMessages();
  const play = usePlayMessages();
  const journey = useUnitJourney(unit, state, signedIn);
  const userId = useUserId();
  const texts = useLearningTexts(userId);
  const mutations = useLearningMutations(userId);
  const [confirming, setConfirming] = useState(false);
  const [showTexts, setShowTexts] = useState(false);
  const { progress, selected, run, content } = journey;
  const stop = progress.unit.stops[selected];
  const stars = progress.stars[selected] ?? 0;
  const paused = progress.checkpoint?.stop === selected;
  const own = (texts.data ?? []).filter((text) => text.unit === unit);
  const claims = new Set(
    content.data?.flatMap((item) =>
      item.steps.filter((step) => step.kind === 'claim').map((step) => step.id),
    ),
  );
  const action = !signedIn ? t.signIn : paused ? t.resume : stars ? t.again : t.start;

  return (
    <>
      <canvas
        ref={journey.canvas}
        role="img"
        aria-label={t.mapLabel(unit)}
        className="absolute inset-0 size-full touch-none"
      />
      <WorldBar
        progress={progress}
        onReset={
          signedIn && (progress.passed || progress.checkpoint) ? () => setConfirming(true) : null
        }
      />
      <StopRail
        stops={progress.unit.stops}
        stars={progress.stars}
        selected={selected}
        unlocked={journey.unlocked}
        refused={journey.refused}
        onSelect={journey.select}
      />
      {journey.status === 'loading' ? (
        <p role="status" className="absolute inset-0 grid place-items-center text-text-muted">
          {t.loading}
        </p>
      ) : null}
      {journey.status === 'unavailable' ? (
        <p className="absolute inset-x-4 top-1/3 mx-auto max-w-md text-center text-text-muted">
          {t.noWebgl}
        </p>
      ) : null}
      {content.isError ? (
        <p role="alert" className="absolute inset-x-4 top-32 z-10 text-center text-state-error">
          {t.failed}
        </p>
      ) : null}
      {mutations.failed ? (
        <p role="alert" className="absolute inset-x-4 top-32 z-10 text-center text-state-error">
          {t.notSaved}
        </p>
      ) : null}
      {stop && !journey.moving && !run && content.data ? (
        <StopDock
          stop={stop}
          index={selected}
          total={progress.total}
          stars={stars}
          action={action}
          onPlay={() => journey.open(selected)}
        />
      ) : null}
      {run ? (
        <StopRunner
          unit={unit}
          stop={run.stop}
          questions={run.questions}
          resume={run.resume}
          title={
            run.stop === null ? t.practice : (progress.unit.stops[run.stop]?.title ?? play.close)
          }
          texts={own}
          onClose={journey.close}
          onFinish={(result) => void journey.finish(result)}
        />
      ) : null}
      {journey.finale ? (
        <FinaleDialog
          progress={progress}
          lines={own.filter((text) => claims.has(text.stepId))}
          onClose={journey.closeFinale}
          onTexts={() => {
            journey.closeFinale();
            setShowTexts(true);
          }}
        />
      ) : null}
      {showTexts ? <TextsDialog current={unit} onClose={() => setShowTexts(false)} /> : null}
      {confirming ? (
        <ResetDialog
          unit={unit}
          busy={mutations.resetUnit.isPending}
          onClose={() => setConfirming(false)}
          onConfirm={() => mutations.resetUnit.mutate(unit, { onSuccess: onReset })}
        />
      ) : null}
    </>
  );
}
