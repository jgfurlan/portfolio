import { render, screen, within } from '@testing-library/react';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { App } from '../App';
import { PORTRAIT_SIZES } from '../components/Portrait';
import { render as renderOnServer } from '../entry-server';
import { CASE_STUDIES, FIAP_PROJECTS, HERO_STATS, LAB, NAV, OPEN_SOURCE, PROFILE, SYNTHETIC_BRIDGE } from '../data/profile';
import { pngSize, webpSize } from './image-size';
import { renderedText } from './rendered-text';

/** Year claims that contradict facts.md: no 7+, none counted as engineering experience beyond Aug 2026. */
const yearsClaims = (text: string) =>
  [
    /\b7\+/,
    /years of experience\s*[0-9]+\+/i,
    /\b[0-9]+\+?\s*years\s+(of|in|as)\s+(an?\s+)?(software|engineering|full[- ]stack|backend)/i,
    /\b[0-9]+\+?\s*years\s+of\s+experience/i,
  ]
    .filter((rule) => rule.test(text))
    .map(String);

/** The UNSUPPORTED list of cv-verdade: skills with no fact in facts.md, with common aliases. */
const UNSUPPORTED: readonly (readonly [string, RegExp])[] = [
  ['Go', /\bGo\b/],
  ['Kubernetes', /kubernetes/i],
  ['K8s', /\bk8s\b/i],
  ['Terraform', /terraform/i],
  ['IaC', /\bIaC\b|infrastructure as code/i],
  ['LangGraph', /langgraph/i],
  ['Vector DB', /vector (db|database)/i],
  ['RAG', /\bRAG\b/],
  ['MLOps', /mlops/i],
  ['AWS', /\bAWS\b/],
  ['GCP', /\bGCP\b/],
  ['OpenAI API', /open ?ai api/i],
  ['Tool Calling', /tool calling/i],
  ['Tailwind', /tailwind/i],
  ['MySQL', /mysql/i],
  ['Quarkus', /quarkus/i],
  ['Distributed Systems', /distributed systems/i],
  ['AI Agents Development', /ai agents development/i],
];
const unsupportedSkills = (text: string) => UNSUPPORTED.filter(([, re]) => re.test(text)).map(([name]) => name);

// Vitest runs from the project root.
const ROOT = process.cwd();
const publicFile = (src: string) => resolve(ROOT, 'public', src.replace(import.meta.env.BASE_URL, ''));
const readIndex = () => new DOMParser().parseFromString(readFileSync(resolve(ROOT, 'index.html'), 'utf8'), 'text/html');

/** The CSS rules the noscript block uses to reveal what the server rendered hidden. */
function noscriptResets(): CSSStyleRule[] {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(readIndex().querySelector('noscript style')?.textContent ?? '');
  return ([...sheet.cssRules] as CSSStyleRule[]).filter(
    (rule) => rule.style.getPropertyValue('transform') === 'none' && rule.style.getPropertyPriority('transform') === 'important',
  );
}

const serverPage = () => new DOMParser().parseFromString(`<div id="root">${renderOnServer()}</div>`, 'text/html');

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

  it('opens new tabs safely, only for https pages or files the site ships', () => {
    const { container } = render(<App />);
    for (const link of container.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]')) {
      const href = link.getAttribute('href') ?? '';
      expect(link.rel, href).toContain('noreferrer');
      if (!href.startsWith('https://')) expect(existsSync(publicFile(href)), href).toBe(true);
    }
  });
});

describe('resume', () => {
  it('offers the PDF in the hero and in contact, from a PDF file the site ships', () => {
    const links = [...serverPage().querySelectorAll<HTMLAnchorElement>('a')].filter(
      (a) => a.textContent?.trim() === 'Resume (PDF)',
    );
    expect(links.map((a) => a.closest('section')?.id)).toEqual(['top', 'contact']);
    for (const link of links) {
      const href = link.getAttribute('href') ?? '';
      expect(href.startsWith(import.meta.env.BASE_URL)).toBe(true);
      expect(link.getAttribute('type')).toBe('application/pdf');
      expect(readFileSync(publicFile(href)).subarray(0, 5).toString('latin1')).toBe('%PDF-');
    }
  });
});

describe('without JavaScript', () => {
  it('reveals every revenue bridge bar that the server renders collapsed', () => {
    const resets = noscriptResets();
    const page = serverPage();
    const bars = [...page.querySelectorAll<SVGPathElement>('[aria-label="Revenue bridge bars"] path')];
    expect(bars).toHaveLength(SYNTHETIC_BRIDGE.length);
    for (const bar of bars) {
      expect(bar.getAttribute('style')).toContain('scaleY(0)');
      expect(resets.some((rule) => bar.matches(rule.selectorText))).toBe(true);
    }
  });

  it('reveals nothing in the header that only makes sense once scripts run', () => {
    const resets = noscriptResets();
    const nav = serverPage().querySelector('nav[aria-label="Primary"]');
    expect(nav).not.toBeNull();
    for (const rule of resets) {
      expect(nav?.querySelectorAll(rule.selectorText), rule.selectorText).toHaveLength(0);
    }
  });

  it('keeps every highlight in the prerendered HTML, the extra ones in a closed disclosure', () => {
    const page = serverPage();
    for (const study of CASE_STUDIES) {
      const article = page.getElementById(study.id);
      expect(article, study.id).not.toBeNull();
      const details = article?.querySelector('details');
      expect(details?.hasAttribute('open') ?? false).toBe(false);
      for (const [i, highlight] of study.highlights.entries()) {
        const inDetails = details?.textContent?.includes(highlight) ?? false;
        expect(article?.textContent, highlight).toContain(highlight);
        expect(inDetails, `${study.id} #${i + 1}`).toBe(i >= 3);
      }
    }
    for (const highlight of LAB.highlights) expect(page.getElementById('lab')?.textContent).toContain(highlight);
  });
});

describe('work order and layout', () => {
  it('leads with Payment integrity and DeCripto, then the Pop-Up System', () => {
    render(<App />);
    const articles = [...document.querySelectorAll('#work article[id]')].map((a) => a.id);
    expect(articles.slice(0, 3)).toEqual(['payments', 'decripto', 'popups']);
    expect(articles).toHaveLength(CASE_STUDIES.length);
    const indexes = CASE_STUDIES.map((c) => c.index);
    expect(indexes).toEqual(['01', '02', '03', '04', '05']);
  });
});

describe('accessible names', () => {
  it('start with the text a sighted user sees', () => {
    render(<App />);
    expect(screen.getByRole('link', { name: `${PROFILE.shortName}, back to top` })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Read the page/ })).toBeInTheDocument();
    const fullScreen = screen.getAllByRole('button', { name: /^Full screen/ });
    const fiapScreens = FIAP_PROJECTS.filter((p) => p.screen).length;
    expect(fullScreen.length).toBe(CASE_STUDIES.filter((c) => c.screens.length > 0).length + fiapScreens);
  });
});

describe('sharing and search', () => {
  it('points canonical, Open Graph, robots.txt and the sitemap at one absolute site URL', () => {
    const index = readIndex();
    const attr = (selector: string, name: string) => index.querySelector(selector)?.getAttribute(name) ?? '';
    const site = attr('link[rel="canonical"]', 'href');
    expect(site).toMatch(/^https:\/\/[^/]+\/(.+\/)?$/);
    expect(attr('meta[property="og:url"]', 'content')).toBe(site);
    expect(attr('meta[property="og:image"]', 'content')).toBe(`${site}og-image.png`);
    expect(attr('meta[name="twitter:image"]', 'content')).toBe(`${site}og-image.png`);
    expect(attr('meta[name="twitter:card"]', 'content')).toBe('summary_large_image');

    const robots = readFileSync(publicFile('robots.txt'), 'utf8');
    expect(robots).toMatch(/^User-agent: \*$/m);
    expect(robots.match(/^Sitemap: (.+)$/m)?.[1]).toBe(`${site}sitemap.xml`);

    const sitemap = new DOMParser().parseFromString(readFileSync(publicFile('sitemap.xml'), 'utf8'), 'application/xml');
    expect([...sitemap.getElementsByTagName('loc')].map((loc) => loc.textContent)).toEqual([site]);
  });

  it('ships a 1200x630 PNG preview image with matching declared size', () => {
    const index = readIndex();
    expect(pngSize(publicFile('og-image.png'))).toEqual({ width: 1200, height: 630 });
    expect(index.querySelector('meta[property="og:image:width"]')?.getAttribute('content')).toBe('1200');
    expect(index.querySelector('meta[property="og:image:height"]')?.getAttribute('content')).toBe('630');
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

  it('cover every screenshot listed in the case studies, at the size they declare', () => {
    const screens = [...CASE_STUDIES.flatMap((c) => c.screens), ...FIAP_PROJECTS.flatMap((p) => (p.screen ? [p.screen] : []))];
    expect(screens.length).toBeGreaterThanOrEqual(11);
    for (const s of screens) {
      expect(webpSize(publicFile(s.src)), s.src).toEqual({ width: s.width, height: s.height });
      expect(s.alt.length).toBeGreaterThan(20);
    }
    for (const c of CASE_STUDIES) {
      if (c.preview) expect(existsSync(publicFile(c.preview)), c.preview).toBe(true);
    }
  });

  it('give every screenshot a 4:3 phone crop at about twice a phone display width', () => {
    // A 320 to 360 px wide frame on a 2x screen needs 640 to 720 source pixels to stay sharp.
    for (const s of [...CASE_STUDIES.flatMap((c) => c.screens), ...FIAP_PROJECTS.flatMap((p) => (p.screen ? [p.screen] : []))]) {
      const size = webpSize(publicFile(s.mobile.src));
      expect(size, s.mobile.src).toEqual({ width: s.mobile.width, height: s.mobile.height });
      expect(size.width).toBeGreaterThanOrEqual(640);
      expect(size.width).toBeLessThanOrEqual(720);
      expect(size.width * 3).toBe(size.height * 4);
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

  it('lists the recess pull requests with the status facts.md gives them (open stays Open)', () => {
    const status = Object.fromEntries(OPEN_SOURCE.map((o) => [o.id, o.status]));
    expect(status).toEqual({
      'warp-12380': 'Merged',
      'warp-16373': 'Merged',
      'gh-axi-294': 'Merged',
      'axi-322': 'Merged via maintainer',
      'chrome-devtools-axi-224': 'Open',
      'temporal-843': 'Open',
      'infisical-8540': 'Open',
      'gemini-axi': 'Public tool',
      'fintech-fiap-2026': 'Academic project',
    });
    const maintainerPort = OPEN_SOURCE.find((o) => o.id === 'axi-322');
    expect(maintainerPort?.href).toBe('https://github.com/kunchenguid/axi/pull/322');
    expect(JSON.stringify(OPEN_SOURCE)).not.toMatch(/axi\/pull\/321|#2837|#2839/);
  });

  it('renders the FIAP academic project card with its repository link', () => {
    render(<App />);
    const section = document.getElementById('open-source') as HTMLElement;
    const link = within(section).getByRole('link', { name: 'Personal finance app (FIAP)' });
    expect(link).toHaveAttribute('href', 'https://github.com/jgfurlan/fintech-fiap-2026');
    expect(within(section).getByText('Academic project')).toBeInTheDocument();
    expect(within(section).getByText('Implemented by coding agents under my direction')).toBeInTheDocument();
  });

  it('counts engineering from Aug 2026 and data work from Oct 2019, never as 7+ years (captain, anos_cv = separado)', () => {
    const stats = HERO_STATS.map((s) => `${s.value} ${s.label}`).join('\n');
    expect(yearsClaims(`${renderedText()}\n${stats}`)).toEqual([]);
    expect(within(document.getElementById('about') as HTMLElement).getByText(/since October 2019/)).toBeInTheDocument();
    expect(document.getElementById('about')?.textContent).toContain('software engineer since August 2026');
  });

  it('flags inflated years however the stat markup orders its label and value', () => {
    expect(yearsClaims('years of experience7+')).not.toEqual([]);
    expect(yearsClaims('7+ years of experience')).not.toEqual([]);
    expect(yearsClaims('I have 7 years as a software engineer')).not.toEqual([]);
    expect(yearsClaims('11 years in lab operations')).toEqual([]);
  });

  it('names none of the skills the facts bank lacks (cv-verdade UNSUPPORTED list)', () => {
    expect(unsupportedSkills(renderedText())).toEqual([]);
    expect(unsupportedSkills('Skills: Go, K8s, IaC and Open AI API')).toEqual(['Go', 'K8s', 'IaC', 'OpenAI API']);
  });

  it('says the FIAP finance app runs Playwright in CI since PR #23 (facts.md, 2026-12-30)', () => {
    const fiap = OPEN_SOURCE.find((o) => o.id === 'fintech-fiap-2026');
    const playwright = fiap?.points.filter((p) => /playwright/i.test(p)) ?? [];
    expect(playwright).toHaveLength(1);
    expect(playwright[0]).toMatch(/runs in CI.*PR #23/);
    expect(fiap?.points.join(' ')).not.toMatch(/not run in CI/);
  });

  it('keeps TerraPulse unlinked because its repository is private, and shows no model numbers for guarda-pii-br', () => {
    const terrapulse = FIAP_PROJECTS.find((p) => p.id === 'terrapulse');
    expect(terrapulse?.links).toEqual([]);
    expect(terrapulse?.access).toMatch(/Private/);
    expect(JSON.stringify(FIAP_PROJECTS)).not.toMatch(/github\.com\/jgfurlan\/terrapulse/i);
    const guarda = FIAP_PROJECTS.find((p) => p.id === 'guarda-pii-br');
    expect(guarda?.points.join(' ')).toMatch(/not yet evaluated against real models/);
    expect(guarda?.links.map((l) => l.href)).toEqual([
      'https://jgfurlan.github.io/guarda-pii-br/',
      'https://github.com/jgfurlan/guarda-pii-br',
    ]);
  });

  it('labels the lab numbers as synthetic wherever they appear', () => {
    render(<App />);
    const lab = document.getElementById('lab');
    expect(lab).not.toBeNull();
    expect(within(lab as HTMLElement).getAllByText(/synthetic/i).length).toBeGreaterThanOrEqual(3);
  });
});
