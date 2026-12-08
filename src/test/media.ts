// Shared switch for the matchMedia stand-in in setup.ts.
const state = { reducedMotion: false };

export function setReducedMotion(value: boolean): void {
  state.reducedMotion = value;
}

export function prefersReducedMotion(): boolean {
  return state.reducedMotion;
}
