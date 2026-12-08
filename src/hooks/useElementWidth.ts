import { useCallback, useState } from 'react';

/** Tracks an element's content width, so SVG can draw in real pixels. */
export function useElementWidth<T extends HTMLElement>(fallback: number) {
  const [width, setWidth] = useState(fallback);

  const ref = useCallback((node: T | null) => {
    if (!node || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([entry]) => {
      const next = Math.round(entry?.contentRect.width ?? 0);
      if (next > 0) setWidth(next);
    });
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  return [ref, width] as const;
}
