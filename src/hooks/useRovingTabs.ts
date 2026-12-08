import { useCallback, useRef, type KeyboardEvent } from 'react';

const KEY_STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/**
 * Keyboard model for a WAI-ARIA tablist with automatic activation: arrows
 * move and select, Home and End jump to the ends, focus follows selection.
 */
export function useRovingTabs(count: number, selected: number, onSelect: (index: number) => void) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const setRef = useCallback(
    (index: number) => (el: HTMLButtonElement | null) => {
      refs.current[index] = el;
    },
    [],
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>) => {
      let next: number | undefined;
      const step = KEY_STEP[event.key];
      if (step !== undefined) next = (selected + step + count) % count;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = count - 1;
      if (next === undefined) return;
      event.preventDefault();
      onSelect(next);
      refs.current[next]?.focus();
    },
    [count, selected, onSelect],
  );

  const tabProps = (index: number) => ({
    ref: setRef(index),
    role: 'tab' as const,
    type: 'button' as const,
    'aria-selected': index === selected,
    tabIndex: index === selected ? 0 : -1,
    onClick: () => onSelect(index),
    onKeyDown,
  });

  return { tabProps };
}
