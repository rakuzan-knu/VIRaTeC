import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { unitProgress, useUnitContent, type LearningState } from '@/entities/learning';
import { learningSound, type RunQuestion } from '@/features/play-learning-stop';
import { buildLearningUnitPath, ROUTES } from '@/shared/config/routes';
import type { LearningCheckpointData } from '@viratec/contracts';
import { useWorld } from './useWorld';

interface ActiveRun {
  stop: number | null;
  questions: RunQuestion[];
  resume: LearningCheckpointData | null;
}

const DIVE_MS = 550;
const CHEER_MS = 500;
const ADVANCE_MS = 1700;

const pause = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export function useUnitJourney(unit: number, state: LearningState, signedIn: boolean) {
  const navigate = useNavigate();
  const [search, setSearch] = useSearchParams();
  const content = useUnitContent(unit);
  const progress = unitProgress(state, unit);
  const { canvas, world, status } = useWorld(unit);
  const last = progress.total - 1;
  const unlocked = signedIn ? progress.unlocked : last;
  const requested = Number(search.get('stop')) - 1;
  const [selected, setSelected] = useState(() => {
    if (requested >= 0 && requested <= unlocked) return requested;
    return signedIn ? (progress.checkpoint?.stop ?? progress.unlocked) : 0;
  });
  const [run, setRun] = useState<ActiveRun | null>(null);
  const [moving, setMoving] = useState(false);
  const [finale, setFinale] = useState(false);
  const [refused, setRefused] = useState<number | null>(null);
  const alive = useRef(true);
  const started = useRef(false);
  const launching = useRef(false);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const travel = async (index: number) => {
    setSelected(index);
    setMoving(true);
    await world.current?.hopTo(index);
    if (alive.current) setMoving(false);
  };

  const launch = async (next: ActiveRun) => {
    if (launching.current) return;
    launching.current = true;
    learningSound.tap();
    setFinale(false);
    world.current?.dive(true);
    if (world.current) await pause(DIVE_MS);
    launching.current = false;
    if (alive.current) setRun(next);
  };

  const open = (index: number) => {
    if (!signedIn) {
      void navigate(ROUTES.LOGIN, { state: { from: buildLearningUnitPath(unit) } });
      return;
    }
    const stop = content.data?.[index];
    if (!stop) return;
    const saved = progress.checkpoint;
    void launch({
      stop: index,
      questions: stop.steps.map((step) => ({ step, stop: index })),
      resume: saved?.stop === index ? saved.data : null,
    });
  };

  const practise = () => {
    const wrong = new Set(state.mistakes.map((mistake) => mistake.stepId));
    const questions = (content.data ?? []).flatMap((stop, index) =>
      stop.steps.filter((step) => wrong.has(step.id)).map((step) => ({ step, stop: index })),
    );
    if (questions.length) void launch({ stop: null, questions, resume: null });
  };

  const select = (index: number) => {
    if (world.current?.busy || moving || run || launching.current) return;
    if (index > unlocked) {
      learningSound.bad();
      setRefused(index);
      return;
    }
    if (index === selected) return open(index);
    learningSound.hop(index);
    void travel(index);
  };

  const close = () => {
    setRun(null);
    world.current?.dive(false);
  };

  const finish = async (result: { stop: number } | null) => {
    close();
    if (!result) return;
    const first = !progress.stars[result.stop];
    await pause(CHEER_MS);
    if (!alive.current) return;
    world.current?.complete(result.stop);
    await pause(ADVANCE_MS);
    if (!alive.current) return;
    if (result.stop === last) {
      world.current?.celebrate();
      setFinale(true);
    } else if (first) await travel(result.stop + 1);
  };

  useEffect(() => {
    const node = world.current;
    if (status !== 'ready' || !node) return;
    node.onPick = select;
  });

  const ready = status !== 'loading' && Boolean(content.data);

  useEffect(() => {
    if (!ready || started.current) return;
    started.current = true;
    const node = world.current;
    if (node) {
      node.jumpTo(selected);
      progress.stars.forEach((stars, index) => {
        if (stars) node.complete(index, false);
      });
      node.intro();
    }
    if (signedIn && search.has('review')) practise();
    else if (signedIn && search.has('stop') && requested === selected) open(selected);
    if (search.size) setSearch({}, { replace: true });
  });

  return {
    canvas,
    status,
    content,
    progress,
    unlocked,
    selected,
    moving,
    run,
    finale,
    refused,
    select,
    open,
    close,
    finish,
    closeFinale: () => setFinale(false),
  };
}
