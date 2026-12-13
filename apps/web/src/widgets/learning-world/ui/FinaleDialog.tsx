import { Link } from 'react-router-dom';
import type { LearningText, UnitProgress } from '@/entities/learning';
import { ROUTES } from '@/shared/config/routes';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/dialog';
import { linkButtonClassName } from '@/shared/ui/link-button';
import { useWorldMessages } from '../model/messages';

interface FinaleDialogProps {
  progress: UnitProgress;
  lines: LearningText[];
  onTexts: () => void;
  onClose: () => void;
}

export function FinaleDialog({ progress, lines, onTexts, onClose }: FinaleDialogProps) {
  const t = useWorldMessages();
  const stars = progress.stars.reduce((sum, value) => sum + value, 0);
  return (
    <Dialog
      open
      title={t.speaks}
      description={`${t.complete(progress.index)} · ${t.total(progress.xp, stars)}`}
      closeLabel={t.toMap}
      onClose={onClose}
    >
      <div className="flex flex-col gap-4">
        {lines.length ? (
          <ul lang="en" className="list-disc pl-5 text-label text-text-muted">
            {lines.map((line) => (
              <li key={line.stepId}>{line.body}</li>
            ))}
          </ul>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <Link to={ROUTES.LEARNING} className={linkButtonClassName({ size: 'md' })}>
            {t.back}
          </Link>
          <Button label={t.myTexts} variant="secondary" size="md" onClick={onTexts} />
        </div>
      </div>
    </Dialog>
  );
}
