import { useState } from 'react';
import { LEARNING_UNITS, useLearningMutations, useLearningTexts } from '@/entities/learning';
import { useUserId } from '@/entities/session';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/dialog';
import { useTextMessages } from '../model/messages';
import { PrintSheet } from './PrintSheet';
import { UnitTexts } from './UnitTexts';

interface TextsDialogProps {
  current: number;
  onClose: () => void;
}

export function TextsDialog({ current, onClose }: TextsDialogProps) {
  const t = useTextMessages();
  const userId = useUserId();
  const texts = useLearningTexts(userId);
  const mutations = useLearningMutations(userId);
  const [open, setOpen] = useState<number | null>(current);
  const list = texts.data;

  return (
    <Dialog open title={t.title} closeLabel={t.close} onClose={onClose}>
      {list ? (
        <div className="flex max-h-[70vh] flex-col gap-3 overflow-y-auto">
          <Button
            label={t.print}
            variant="secondary"
            size="md"
            disabled={!list.length}
            onClick={() => window.print()}
          />
          {!list.length ? <p className="text-label text-text-muted">{t.empty}</p> : null}
          {mutations.failed ? <p className="text-label text-state-error">{t.notSaved}</p> : null}
          {LEARNING_UNITS.map((unit, index) => (
            <UnitTexts
              key={unit.title}
              unit={index}
              texts={list.filter((text) => text.unit === index)}
              open={open === index}
              onToggle={(next) => setOpen((now) => (next ? index : now === index ? null : now))}
              onSave={(stepId, body) => mutations.saveText({ stepId, unit: index, body })}
            />
          ))}
          <PrintSheet texts={list} />
        </div>
      ) : (
        <p className="text-label text-text-muted" role="status">
          {texts.isError ? t.failed : t.loading}
        </p>
      )}
    </Dialog>
  );
}
