import { LEARNING_UNITS, useUnitContent, type LearningText } from '@/entities/learning';
import { storyId } from '../lib/story';
import { useTextMessages } from '../model/messages';
import { StoryEditor } from './StoryEditor';
import { TextEntry } from './TextEntry';

interface UnitTextsProps {
  unit: number;
  texts: LearningText[];
  open: boolean;
  onToggle: (open: boolean) => void;
  onSave: (stepId: string, body: string) => void;
}

export function UnitTexts({ unit, texts, open, onToggle, onSave }: UnitTextsProps) {
  const t = useTextMessages();
  const content = useUnitContent(unit, open);
  const written = texts.filter((text) => text.stepId !== storyId(unit));
  const prompts = new Map(
    content.data?.flatMap((stop) => stop.steps.map((step) => [step.id, step.prompt] as const)),
  );
  const title = LEARNING_UNITS[unit]?.title ?? '';

  return (
    <details
      open={open}
      onToggle={(event) => onToggle(event.currentTarget.open)}
      className="rounded-card border border-border-default px-4 py-3"
    >
      <summary className="min-h-6 cursor-pointer text-control-md font-semibold text-text-primary">
        {t.unit(unit, title)}
        {written.length ? (
          <span className="ml-2 text-label font-normal text-brand-cyan">
            {t.saved(written.length)}
          </span>
        ) : null}
      </summary>
      {open ? (
        <div className="mt-3 flex flex-col gap-3">
          {written.map((text) => (
            <TextEntry
              key={text.stepId}
              title={prompts.get(text.stepId) ?? title}
              body={text.body}
              onRemove={() => onSave(text.stepId, '')}
            />
          ))}
          <StoryEditor
            initial={texts.find((text) => text.stepId === storyId(unit))?.body ?? ''}
            onSave={(body) => onSave(storyId(unit), body)}
          />
        </div>
      ) : null}
    </details>
  );
}
