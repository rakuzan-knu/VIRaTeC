import { allUnitProgress, dayStreak, EMPTY_STATE, useLearningState } from '@/entities/learning';
import { useUserId } from '@/entities/session';

export function useLearningDashboard() {
  const userId = useUserId();
  const query = useLearningState(userId);
  const state = query.data ?? EMPTY_STATE;
  const units = allUnitProgress(state);
  const last = units[state.lastUnit ?? 0] ?? units[0];
  const target =
    last?.status === 'done'
      ? (units.find((u) => u.status !== 'done' && u.index > last.index) ??
        units.find((u) => u.status !== 'done') ??
        last)
      : last;

  return {
    units,
    target,
    streak: dayStreak(state.days),
    mistakes: state.mistakes,
    ready: Boolean(query.data),
    failed: query.isError,
    retry: () => void query.refetch(),
  };
}
