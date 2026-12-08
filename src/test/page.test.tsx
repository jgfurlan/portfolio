import { render, screen, within } from '@testing-library/react';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { PORTRAIT_SIZES } from '../components/Portrait';
import { render as renderOnServer } from '../entry-server';
import { CASE_STUDIES, NAV, OPEN_SOURCE, PROFILE, SYNTHETIC_BRIDGE } from '../data/profile';

// Vitest runs from the project root.
const ROOT = process.cwd();
const publicFile = (src: string) => resolve(ROOT, 'public', src.replace(/^\//, ''));

describe('page structure', () => {
  it('features every project the captain asked for', () => {
    render(<App />);
    for (const title of ['Pop-Up System', 'DeCripto', 'Pulso', 'Back-office', 'Payment integrity', 'Laboratório Furlan']) {
      expect(screen.getAllByRole('heading', { name: new RegExp(title) }).length).toBeGreaterThan(0);
    }
    expect(screen.getAllByText(/TCR Finance/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Hubib/).length).toBeGreaterThan(0);
  });

  it('has one h1 and nav links that all land on a section', () => {
    const { container } = render(<App />);
    expect(container.querySelectorAll('h1')).toHaveLength(1);
    for (const item of NAV) {
      expect(document.getElementById(item.id), item.id).not.toBeNull();
    }
    for (const link of container.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
      const id = link.getAttribute('href')?.slice(1) ?? '';
      expect(document.getElementById(id), `#${id}`).not.toBeNull();
    }
  });

  it('opens external links safely', () => {
    const { container } = render(<App />);
    for (const link of container.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]')) {
      expect(link.rel).toContain('noreferrer');
      expect(link.href.startsWith('https://')).toBe(true);
    }
  });
});

describe('without JavaScript', () => {
  it('reveals every revenue bridge bar that the server renders collapsed', () => {
    const index = new DOMParser().parseFromString(readFileSync(resolve(ROOT, 'index.html'), 'utf8'), 'text/html');
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(index.querySelector('noscript style')?.textContent ?? '');
    const resets = ([...sheet.cssRules] as CSSStyleRule[]).filter(
      (rule) => rule.style.getPropertyValue('transform') === 'none' && rule.style.getPropertyPriority('transform') === 'important',
    );

    const page = new DOMParser().parseFromString(`<div id="root">${renderOnServer()}</div>`, 'text/html');
    const bars = [...page.querySelectorAll<SVGPathElement>('[aria-label="Revenue bridge bars"] path')];
    expect(bars).toHaveLength(SYNTHETIC_BRIDGE.length);
    for (const bar of bars) {
      expect(bar.getAttribute('style')).toContain('scaleY(0)');
      expect(resets.some((rule) => bar.matches(rule.selectorText))).toBe(true);
    }
  });
});

describe('images', () => {
  it('ship with alt text and point at files that exist', () => {
    const { container } = render(<App />);
    const images = [...container.querySelectorAll('img')];
    expect(images.length).toBeGreaterThan(3);
    for (const img of images) {
      expect(img.hasAttribute('alt'), img.src).toBe(true);
      expect(img.getAttribute('width')).toBeTruthy();
      expect(img.getAttribute('height')).toBeTruthy();
      expect(existsSync(publicFile(img.getAttribute('src') ?? '')), img.getAttribute('src') ?? '').toBe(true);
    }
  });

  it('cover every screenshot listed in the case studies', () => {
    const screens = CASE_STUDIES.flatMap((c) => c.screens);
    expect(screens.length).toBeGreaterThanOrEqual(9);
    for (const s of screens) {
      expect(existsSync(publicFile(s.src)), s.src).toBe(true);
      expect(s.alt.length).toBeGreaterThan(20);
    }
    for (const c of CASE_STUDIES) {
      if (c.preview) expect(existsSync(publicFile(c.preview)), c.preview).toBe(true);
    }
  });

  it('use the real portrait as a prioritized image matching the preload hint', () => {
    render(<App />);
    const portrait = screen.getByAltText(PROFILE.portrait.alt);
    expect(portrait).toHaveAttribute('fetchpriority', 'high');
    expect(portrait).toHaveAttribute('sizes', PORTRAIT_SIZES);
    for (const candidate of PROFILE.portrait.srcSet.split(',')) {
      expect(existsSync(publicFile(candidate.trim().split(' ')[0] ?? ''))).toBe(true);
    }
    const html = readFileSync(resolve(ROOT, 'index.html'), 'utf8');
    const preload = new DOMParser().parseFromString(html, 'text/html').querySelector('link[rel="preload"][as="image"]');
    expect(preload?.getAttribute('imagesrcset')).toBe(portrait.getAttribute('srcset'));
    expect(preload?.getAttribute('imagesizes')).toBe(portrait.getAttribute('sizes'));
  });
});

describe('verified facts', () => {
  it('closes the synthetic revenue bridge exactly', () => {
    const first = SYNTHETIC_BRIDGE[0];
    const last = SYNTHETIC_BRIDGE[SYNTHETIC_BRIDGE.length - 1];
    const deltas = SYNTHETIC_BRIDGE.filter((s) => s.kind === 'delta').reduce((sum, s) => sum + s.value, 0);
    expect(first?.kind).toBe('total');
    expect(last?.kind).toBe('total');
    expect((first?.value ?? 0) + deltas).toBe(last?.value);
  });

  it('lists only merged pull requests and the public tool as open source', () => {
    expect(OPEN_SOURCE.map((o) => o.id)).toEqual(['warp-12380', 'warp-16373', 'gemini-axi']);
    for (const item of OPEN_SOURCE) {
      expect(['Merged', 'Public tool']).toContain(item.status);
      if (item.status === 'Merged') expect(item.href).toMatch(/^https:\/\/github\.com\/warpdotdev\/warp\/pull\/(12380|16373)$/);
    }
  });

  it('labels the lab numbers as synthetic wherever they appear', () => {
    render(<App />);
    const lab = document.getElementById('lab');
    expect(lab).not.toBeNull();
    expect(within(lab as HTMLElement).getAllByText(/synthetic/i).length).toBeGreaterThanOrEqual(3);
  });
});
