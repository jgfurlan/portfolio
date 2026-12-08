const brl = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

export function formatBRL(value: number): string {
  return brl.format(value);
}

export function formatSignedBRL(value: number): string {
  if (value === 0) return formatBRL(0);
  return `${value > 0 ? '+' : '-'}${formatBRL(Math.abs(value))}`;
}

export function formatPercent(ratio: number, digits = 1): string {
  return `${(ratio * 100).toFixed(digits)}%`;
}

/** Percentage points between two ratios, signed, one decimal. */
export function formatPoints(delta: number): string {
  const pp = delta * 100;
  const rounded = Math.abs(pp) < 0.05 ? 0 : pp;
  return `${rounded > 0 ? '+' : rounded < 0 ? '-' : ''}${Math.abs(rounded).toFixed(1)} p.p.`;
}
