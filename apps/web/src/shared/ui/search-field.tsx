import { useRef, type ComponentProps, type KeyboardEvent } from 'react';
import { Search } from 'lucide-react';
import { HOTKEYS, cn, useHotkey } from '@/shared/lib';

interface SearchFieldProps extends Omit<ComponentProps<'input'>, 'type' | 'ref'> {
  containerClassName?: string;
}

export function SearchField({
  containerClassName,
  className,
  onKeyDown,
  ...props
}: SearchFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const focusSearch = () => {
    const input = inputRef.current;
    if (!input || input.getClientRects().length === 0) return false;
    input.focus();
    input.select();
  };

  useHotkey(HOTKEYS.search, focusSearch);
  useHotkey(HOTKEYS.searchMod, focusSearch);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.key === 'Escape' && !event.currentTarget.value) event.currentTarget.blur();
  };

  return (
    <label
      className={cn(
        'group flex items-center gap-2.5 rounded-[14px] border border-white/14 bg-white/6 px-4 py-3 focus-within:border-viratec-lime focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-viratec-lime',
        containerClassName,
      )}
    >
      <Search aria-hidden="true" className="size-4 shrink-0 text-viratec-subtle" />
      <input
        ref={inputRef}
        type="search"
        aria-keyshortcuts={`${HOTKEYS.search.aria} ${HOTKEYS.searchMod.aria}`}
        onKeyDown={handleKeyDown}
        className={cn(
          'min-h-6 w-full min-w-0 bg-transparent text-[15px] leading-normal text-white outline-hidden placeholder:text-viratec-subtle',
          className,
        )}
        {...props}
      />
      <kbd
        aria-hidden="true"
        className="hidden shrink-0 rounded-md border border-white/14 px-1.5 font-sans text-xs leading-5 text-viratec-subtle sm:pointer-fine:inline-block sm:pointer-fine:group-focus-within:hidden"
      >
        {HOTKEYS.searchMod.label}
      </kbd>
    </label>
  );
}
