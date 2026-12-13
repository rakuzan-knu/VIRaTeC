import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/dialog';
import { useWorldMessages } from '../model/messages';

interface ResetDialogProps {
  unit: number;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ResetDialog({ unit, busy, onClose, onConfirm }: ResetDialogProps) {
  const t = useWorldMessages();
  return (
    <Dialog
      open
      title={t.resetTitle(unit)}
      description={t.resetText}
      closeLabel={t.cancel}
      onClose={onClose}
    >
      <div className="flex flex-wrap justify-end gap-3">
        <Button label={t.cancel} variant="secondary" size="md" onClick={onClose} />
        <Button label={t.resetConfirm} size="md" loading={busy} onClick={onConfirm} />
      </div>
    </Dialog>
  );
}
