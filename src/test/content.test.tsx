import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { brokenRules, CONTENT_RULES } from '../../scripts/content-rules.mjs';
import { App } from '../App';

function renderedText(): string {
  render(<App />);
  const parts = [document.body.textContent ?? ''];
  for (const el of document.querySelectorAll('*')) {
    for (const attr of ['alt', 'aria-label', 'title', 'href', 'src', 'srcset']) {
      const value = el.getAttribute(attr);
      if (value) parts.push(value);
    }
  }
  return parts.join('\n');
}

describe('content rules', () => {
  it('catch every forbidden pattern they are meant to catch', () => {
    const samples = [
      String.fromCharCode(0x2014),
      String.fromCharCode(0x2013),
      ['Hub', 'Swap'].join(''),
    ];
    for (const sample of samples) expect(brokenRules(sample).length).toBeGreaterThan(0);
    expect(CONTENT_RULES.length).toBe(samples.length);
  });

  it('pass for ordinary copy, including the merged Warp PR numbers', () => {
    expect(brokenRules('warpdotdev/warp #12380 and #16373, Hubib, Pop-Up System')).toEqual([]);
  });

  it('hold for everything the page renders, attributes included', () => {
    expect(brokenRules(renderedText())).toEqual([]);
  });
});
