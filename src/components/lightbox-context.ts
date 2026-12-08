import { createContext, useContext } from 'react';

export interface LightboxItem {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly caption: string;
  readonly label: string;
}

export interface LightboxApi {
  open(items: readonly LightboxItem[], index: number): void;
}

export const LightboxContext = createContext<LightboxApi | null>(null);

export function useLightbox(): LightboxApi {
  const api = useContext(LightboxContext);
  if (!api) throw new Error('useLightbox must be used inside <LightboxProvider>.');
  return api;
}
