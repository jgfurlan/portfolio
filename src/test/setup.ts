import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { prefersReducedMotion, setReducedMotion } from './media';

// jsdom lacks the observers and media APIs the page uses. These stand-ins
// never fire, so scroll-triggered animation stays idle and content renders
// in its final state.

function matchMedia(query: string): MediaQueryList {
  const matches = query.includes('prefers-reduced-motion') ? prefersReducedMotion() : false;
  return {
    matches,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  } as MediaQueryList;
}

class NoopObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): [] {
    return [];
  }
}

Object.defineProperty(window, 'matchMedia', { writable: true, configurable: true, value: vi.fn(matchMedia) });
Object.defineProperty(window, 'IntersectionObserver', { writable: true, configurable: true, value: NoopObserver });
Object.defineProperty(globalThis, 'IntersectionObserver', { writable: true, configurable: true, value: NoopObserver });
Object.defineProperty(window, 'ResizeObserver', { writable: true, configurable: true, value: NoopObserver });
Object.defineProperty(globalThis, 'ResizeObserver', { writable: true, configurable: true, value: NoopObserver });
Object.defineProperty(window, 'scrollTo', { writable: true, configurable: true, value: () => undefined });
Element.prototype.scrollTo = () => undefined;
Element.prototype.scrollIntoView = () => undefined;
HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;

afterEach(() => {
  cleanup();
  setReducedMotion(false);
  document.documentElement.style.overflow = '';
});
