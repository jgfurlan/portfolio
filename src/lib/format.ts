// BRL figures follow pt-BR conventions everywhere (R$ 91.991, 36,6%), matching the
// lab's own reports. The Pulso mock is in USD and keeps en-US conventions.

const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

const percentBR = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatBRL(value: number): string {
  return brl.format(value);
}

export function formatSignedBRL(value: number): string {
  if (value === 0) return formatBRL(0);
  return `${value > 0 ? '+' : '-'}${formatBRL(Math.abs(value))}`;
}

/** A pt-BR percentage with one decimal, signed when asked: +36,6%. */
export function formatPercentBR(ratio: number, signed = false): string {
  const text = percentBR.format(Math.abs(ratio));
  if (!signed || ratio === 0) return ratio < 0 ? `-${text}` : text;
  return `${ratio > 0 ? '+' : '-'}${text}`;
}

/** Thousands as k with a pt-BR decimal comma for chart labels: 251k, +6,2k, -20k. */
export function formatCompactBR(value: number, signed = false): string {
  const abs = Math.abs(value);
  const text =
    abs >= 1000 ? `${(abs / 1000).toFixed(abs >= 10000 ? 0 : 1).replace('.', ',')}k` : String(Math.round(abs));
  if (value === 0) return '0';
  if (value < 0) return `-${text}`;
  return signed ? `+${text}` : text;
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
