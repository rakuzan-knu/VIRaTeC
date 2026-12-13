import { createPortal } from 'react-dom';
import { LEARNING_UNITS, type LearningText } from '@/entities/learning';
import { useTextMessages } from '../model/messages';

export function PrintSheet({ texts }: { texts: LearningText[] }) {
  const t = useTextMessages();
  return createPortal(
    <div className="learning-print hidden bg-white p-8 text-black print:block">
      <h1 className="text-2xl font-semibold">{t.printTitle}</h1>
      <p className="text-sm">{new Date().toLocaleDateString('en-GB')}</p>
      {LEARNING_UNITS.map((unit, index) => {
        const own = texts.filter((text) => text.unit === index && text.body.trim());
        if (!own.length) return null;
        return (
          <section key={unit.title} className="mt-6">
            <h2 className="text-lg font-semibold">{t.unit(index, unit.title)}</h2>
            {own.map((text) => (
              <p key={text.stepId} className="mt-3 text-sm whitespace-pre-wrap">
                {text.body}
              </p>
            ))}
          </section>
        );
      })}
    </div>,
    document.body,
  );
}
