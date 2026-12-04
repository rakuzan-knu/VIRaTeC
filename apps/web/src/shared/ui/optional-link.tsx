import type { ReactNode } from 'react';
import { cn } from '@/shared/lib';
import { safeHref } from '@/shared/lib/safeHref';
import { useCommonMessages } from '@/shared/i18n';
import { Tooltip } from './Tooltip';

interface OptionalLinkProps {
  href: string | null;
  label: string;
  showTooltip?: boolean;
  className?: string;
  unavailableClassName?: string;
  children: ReactNode;
}

export function OptionalLink({
  href,
  label,
  showTooltip = false,
  className,
  unavailableClassName,
  children,
}: OptionalLinkProps) {
  const common = useCommonMessages();
  const sanitizedHref = safeHref(href);

  if (sanitizedHref) {
    const link = (
      <a
        href={sanitizedHref}
        target="_blank"
        rel="noreferrer"
        aria-label={common.opensInNewTab(label)}
        className={className}
      >
        {children}
      </a>
    );
    return showTooltip ? <Tooltip text={label}>{link}</Tooltip> : link;
  }

  if (showTooltip) {
    return (
      <Tooltip text={common.unavailable(label)}>
        <button
          type="button"
          aria-disabled="true"
          aria-label={common.unavailable(label)}
          onClick={(event) => event.preventDefault()}
          className={cn(
            className,
            'cursor-not-allowed opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-viratec-cyan',
            unavailableClassName,
          )}
        >
          {children}
        </button>
      </Tooltip>
    );
  }

  return (
    <span
      role="img"
      aria-label={common.unavailable(label)}
      title={common.notAvailableYet}
      className={cn(className, 'cursor-not-allowed opacity-45', unavailableClassName)}
    >
      {children}
    </span>
  );
}
