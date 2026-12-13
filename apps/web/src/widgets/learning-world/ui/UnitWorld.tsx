import { useState } from 'react';
import { EMPTY_STATE, useLearningState } from '@/entities/learning';
import { useIsAuthenticated, useUserId } from '@/entities/session';
import { Button } from '@/shared/ui/Button';
import { useWorldMessages } from '../model/messages';
import { WorldStage } from './WorldStage';

export function UnitWorld({ unit }: { unit: number }) {
  const t = useWorldMessages();
  const signedIn = useIsAuthenticated();
  const userId = useUserId();
  const query = useLearningState(userId);
  const [generation, setGeneration] = useState(0);
  const state = signedIn ? query.data : EMPTY_STATE;

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-viratec-bg text-text-primary">
      {state ? (
        <WorldStage
          key={`${unit}-${signedIn}-${generation}`}
          unit={unit}
          state={state}
          signedIn={signedIn}
          onReset={() => setGeneration((value) => value + 1)}
        />
      ) : query.isError ? (
        <div role="alert" className="grid h-full place-content-center justify-items-center gap-3">
          <p>{t.failed}</p>
          <Button
            label={t.retry}
            variant="secondary"
            size="md"
            onClick={() => void query.refetch()}
          />
        </div>
      ) : (
        <p role="status" className="grid h-full place-items-center text-text-muted">
          {t.loading}
        </p>
      )}
    </main>
  );
}
