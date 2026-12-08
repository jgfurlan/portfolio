import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { canRunDecorativeWebGL } from '../lib/webgl';
import { setReducedMotion } from './media';

const { createSilkScene } = vi.hoisted(() => ({ createSilkScene: vi.fn(() => null) }));
vi.mock('../lib/silkScene', () => ({ createSilkScene }));

function fakeWindow(options: {
  reduced?: boolean;
  saveData?: boolean;
  deviceMemory?: number;
  cores?: number;
  webgl?: boolean;
}): Window {
  const canvas = { getContext: () => (options.webgl === false ? null : { getExtension: () => null }) };
  return {
    matchMedia: (q: string) => ({ matches: q.includes('reduce') ? Boolean(options.reduced) : false }),
    navigator: {
      connection: { saveData: options.saveData ?? false },
      deviceMemory: options.deviceMemory ?? 8,
      hardwareConcurrency: options.cores ?? 8,
    },
    document: { createElement: () => canvas },
  } as unknown as Window;
}

afterEach(() => {
  createSilkScene.mockClear();
});

describe('reduced motion and device gating', () => {
  it('keeps the WebGL layer off for reduced motion, Save-Data, low memory, few cores or no WebGL', () => {
    expect(canRunDecorativeWebGL(fakeWindow({}))).toBe(true);
    expect(canRunDecorativeWebGL(fakeWindow({ reduced: true }))).toBe(false);
    expect(canRunDecorativeWebGL(fakeWindow({ saveData: true }))).toBe(false);
    expect(canRunDecorativeWebGL(fakeWindow({ deviceMemory: 2 }))).toBe(false);
    expect(canRunDecorativeWebGL(fakeWindow({ cores: 2 }))).toBe(false);
    expect(canRunDecorativeWebGL(fakeWindow({ webgl: false }))).toBe(false);
  });

  it('never loads the WebGL scene when the user prefers reduced motion', async () => {
    setReducedMotion(true);
    render(<App />);
    await act(async () => {
      window.dispatchEvent(new Event('load'));
      await new Promise((r) => setTimeout(r, 900));
    });
    expect(createSilkScene).not.toHaveBeenCalled();
    expect(screen.getByTestId('hero-canvas')).toHaveClass('opacity-0');
  });

  it('renders every section fully visible, with no entrance animation pending', () => {
    setReducedMotion(true);
    const { container } = render(<App />);
    const main = container.querySelector('main');
    expect(main).not.toBeNull();
    const hidden = [...(main as HTMLElement).querySelectorAll<HTMLElement>('[style]')].filter(
      (el) => el.style.opacity === '0' || /scaleY\(0\)|scale\(0\)/.test(el.style.transform),
    );
    expect(hidden).toEqual([]);
  });

  it('keeps the hero headline out of any entrance animation so it can paint first', () => {
    render(<App />);
    const h1 = screen.getByRole('heading', { level: 1 });
    let node: HTMLElement | null = h1;
    while (node) {
      expect(node.style.opacity).not.toBe('0');
      node = node.parentElement;
    }
  });
});
