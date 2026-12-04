import { useEffect, useState } from 'react';
import { defineMessages, useLocalized } from '@/shared/i18n';
import { cn } from '@/shared/lib';

interface ScrollToTopButtonProps {
  /** Scroll offset in pixels after which the button appears. */
  threshold?: number;
  className?: string;
}

const MESSAGES = defineMessages({
  en: { label: 'Back to top' },
  uk: { label: 'Повернутися вгору' },
  de: { label: 'Nach oben' },
  fr: { label: 'Retour en haut' },
  ar: { label: 'العودة إلى الأعلى' },
});

export function ScrollToTopButton({ threshold = 480, className }: ScrollToTopButtonProps) {
  const [visible, setVisible] = useState(false);
  const t = useLocalized(MESSAGES);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > threshold);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [threshold]);

  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={t.label}
      title={t.label}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible || undefined}
      className={cn(
        'fixed bottom-6 end-6 z-30 flex size-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-viratec-bg/80 text-white shadow-[0_12px_32px_rgba(4,9,18,0.45)] backdrop-blur-xl transition-[opacity,transform,border-color,background-color,color] duration-300 ease-apple hover:border-viratec-cyan/60 hover:bg-viratec-bg/95 hover:text-viratec-lime focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-viratec-lime motion-reduce:transition-none',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0',
        className,
      )}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 19V5" />
        <path d="m5 12 7-7 7 7" />
      </svg>
    </button>
  );
}
