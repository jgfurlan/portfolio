import { render } from '@testing-library/react';
import { App } from '../App';

/** Visible text plus the attributes a reader or crawler sees (alt, labels, titles, links). */
export function renderedText(): string {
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
