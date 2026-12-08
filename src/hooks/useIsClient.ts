import { useSyncExternalStore } from 'react';

const noopSubscribe = () => () => undefined;

/** False during server rendering and hydration, true once on the client. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
