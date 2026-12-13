import { useState } from 'react';
import { useTextMessages } from '../model/messages';

interface TextEntryProps {
  title: string;
  body: string;
  onRemove: () => void;
}

const ACTION =
  'min-h-8 cursor-pointer rounded-full border border-border-default px-3 text-label text-text-muted hover:border-border-strong focus-visible:outline-2 focus-visible:outline-border-focus';

export function TextEntry({ title, body, onRemove }: TextEntryProps) {
  const t = useTextMessages();
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  return (
    <article className="rounded-control border border-border-default bg-bg-card p-4">
      <h4 className="text-label font-semibold text-text-primary">{title}</h4>
      <p className="mt-2 text-label whitespace-pre-wrap text-text-muted">{body}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className={ACTION}
          onClick={() => void navigator.clipboard.writeText(body).then(() => setCopied(true))}
        >
          {copied ? t.copied : t.copy}
        </button>
        <button
          type="button"
          className={ACTION}
          onClick={() => (confirming ? onRemove() : setConfirming(true))}
          onBlur={() => setConfirming(false)}
        >
          {confirming ? t.confirmRemove : t.remove}
        </button>
      </div>
    </article>
  );
}
