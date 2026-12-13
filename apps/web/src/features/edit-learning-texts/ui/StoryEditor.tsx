import { useEffect, useRef, useState } from 'react';
import { Textarea } from '@/shared/ui/Textarea';
import { countWords } from '../lib/story';
import { useTextMessages } from '../model/messages';

interface StoryEditorProps {
  initial: string;
  onSave: (body: string) => void;
}

const SAVE_DELAY_MS = 800;

export function StoryEditor({ initial, onSave }: StoryEditorProps) {
  const t = useTextMessages();
  const [text, setText] = useState(initial);
  const pending = useRef<string | null>(null);
  const save = useRef(onSave);

  useEffect(() => {
    save.current = onSave;
  });

  useEffect(() => {
    if (pending.current === null) return;
    const timer = window.setTimeout(() => {
      save.current(text);
      pending.current = null;
    }, SAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [text]);

  useEffect(
    () => () => {
      if (pending.current !== null) save.current(pending.current);
    },
    [],
  );

  return (
    <Textarea
      label={t.story}
      helperText={t.words(countWords(text))}
      placeholder={t.storyHint}
      rows={8}
      maxLength={6000}
      value={text}
      onChange={(event) => {
        pending.current = event.target.value;
        setText(event.target.value);
      }}
    />
  );
}
