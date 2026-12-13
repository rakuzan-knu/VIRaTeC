import { useLearningPageMessages } from '@/widgets/learning-dashboard';

export function HowItWorks() {
  const t = useLearningPageMessages();
  return (
    <section aria-labelledby="learning-how" className="flex flex-col gap-4">
      <h2 id="learning-how" className="font-display text-2xl font-medium">
        {t.how}
      </h2>
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {t.howSteps.map(([title, text], i) => (
          <li key={title} className="rounded-card border border-border-default bg-bg-card p-4">
            <span aria-hidden="true" className="text-label font-semibold text-brand-lime-text">
              {i + 1}
            </span>
            <h3 className="mt-1 text-control-lg font-medium">{title}</h3>
            <p className="mt-1 text-label text-text-muted">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
