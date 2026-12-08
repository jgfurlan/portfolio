import { describe, expect, it } from 'vitest';
import { formatBRL, formatCompactBR, formatPercentBR, formatSignedBRL } from '../lib/format';

// Expected strings follow Brazilian conventions: a dot groups thousands, a comma
// marks decimals, and "R$" is followed by a non-breaking space (U+00A0).
const NBSP = ' ';

describe('pt-BR number formatting for BRL figures', () => {
  it('groups thousands with a dot', () => {
    expect(formatBRL(91991)).toBe(`R$${NBSP}91.991`);
    expect(formatBRL(343124)).toBe(`R$${NBSP}343.124`);
    expect(formatSignedBRL(91991)).toBe(`+R$${NBSP}91.991`);
    expect(formatSignedBRL(-19589)).toBe(`-R$${NBSP}19.589`);
    expect(formatSignedBRL(0)).toBe(`R$${NBSP}0`);
  });

  it('writes percentages with a decimal comma', () => {
    expect(formatPercentBR(0.366)).toBe('36,6%');
    expect(formatPercentBR(0.366, true)).toBe('+36,6%');
    expect(formatPercentBR(-0.05, true)).toBe('-5,0%');
  });

  it('shortens chart labels to thousands with a decimal comma', () => {
    expect(formatCompactBR(251133)).toBe('251k');
    expect(formatCompactBR(6187, true)).toBe('+6,2k');
    expect(formatCompactBR(-19589, true)).toBe('-20k');
    expect(formatCompactBR(0, true)).toBe('0');
    expect(formatCompactBR(100000)).toBe('100k');
  });
});
