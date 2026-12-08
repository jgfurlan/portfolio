// Synthetic Pulso editions for the interactive mock. Every value and alert
// threshold is illustrative.

export interface PulsoEditionData {
  readonly slot: string;
  readonly time: string;
  readonly backing: {
    readonly hot: number | null;
    readonly cold: number | null;
    readonly pix: number | null;
  };
  readonly obligations: {
    readonly wallets: number;
    readonly prediction: number;
    readonly points: number;
  };
  readonly treasury: number;
}

export const PULSO_EDITIONS: readonly PulsoEditionData[] = [
  {
    slot: '00h',
    time: '00:00',
    backing: { hot: 38000, cold: 70000, pix: 12000 },
    obligations: { wallets: 92000, prediction: 5000, points: 3000 },
    treasury: 2000,
  },
  {
    slot: '04h',
    time: '04:00',
    backing: { hot: 36500, cold: 70000, pix: 11200 },
    obligations: { wallets: 92400, prediction: 5100, points: 3000 },
    treasury: 2000,
  },
  {
    slot: '08h',
    time: '08:00',
    backing: { hot: 41200, cold: 70000, pix: 13400 },
    obligations: { wallets: 94800, prediction: 5300, points: 3050 },
    treasury: 2100,
  },
  {
    slot: '12h',
    time: '12:00',
    backing: { hot: 41900, cold: 70000, pix: 10600 },
    obligations: { wallets: 96200, prediction: 5600, points: 3100 },
    treasury: 2100,
  },
  {
    slot: '16h',
    time: '16:00',
    backing: { hot: 9800, cold: 52000, pix: 10400 },
    obligations: { wallets: 97000, prediction: 5800, points: 3100 },
    treasury: 2100,
  },
  {
    slot: '20h',
    time: '20:00',
    backing: { hot: 40100, cold: null, pix: 11900 },
    obligations: { wallets: 97400, prediction: 5900, points: 3100 },
    treasury: 2200,
  },
];

export const COVERAGE_ALERT_BELOW = 0.8;
export const DAILY_DROP_ALERT = 0.08;

export interface PulsoSummary {
  readonly backing: number | null;
  readonly obligations: number;
  readonly coverage: number | null;
  readonly unavailable: readonly string[];
  readonly alerts: readonly string[];
  readonly deltaPrevious: number | null;
  readonly deltaMidnight: number | null;
}

const SOURCE_NAMES: Record<keyof PulsoEditionData['backing'], string> = {
  hot: 'hot wallets',
  cold: 'cold wallets',
  pix: 'PIX pool',
};

function backingOf(edition: PulsoEditionData): number | null {
  const { hot, cold, pix } = edition.backing;
  if (hot === null || cold === null || pix === null) return null;
  return hot + cold + pix;
}

function obligationsOf(edition: PulsoEditionData): number {
  const { wallets, prediction, points } = edition.obligations;
  return wallets + prediction + points;
}

export function coverageOf(edition: PulsoEditionData): number | null {
  const backing = backingOf(edition);
  return backing === null ? null : backing / obligationsOf(edition);
}

/** Same rules as the real edition: missing is never zero, and partial totals are not published. */
export function summarize(editions: readonly PulsoEditionData[], index: number): PulsoSummary {
  const edition = editions[index];
  if (!edition) throw new Error(`No Pulso edition at index ${index}`);
  const backing = backingOf(edition);
  const obligations = obligationsOf(edition);
  const coverage = coverageOf(edition);
  const unavailable = (Object.keys(edition.backing) as (keyof PulsoEditionData['backing'])[])
    .filter((key) => edition.backing[key] === null)
    .map((key) => SOURCE_NAMES[key]);

  const previous = index > 0 ? editions[index - 1] : undefined;
  const midnight = editions[0];
  const previousCoverage = previous ? coverageOf(previous) : null;
  const midnightCoverage = midnight && index > 0 ? coverageOf(midnight) : null;
  const deltaPrevious = coverage !== null && previousCoverage !== null ? coverage - previousCoverage : null;
  const deltaMidnight = coverage !== null && midnightCoverage !== null ? coverage - midnightCoverage : null;

  const alerts: string[] = [];
  if (coverage !== null && coverage < COVERAGE_ALERT_BELOW) {
    alerts.push('Coverage is under the illustrative 80% floor');
  }
  if (deltaMidnight !== null && deltaMidnight < -DAILY_DROP_ALERT) {
    alerts.push('Coverage fell more than the illustrative 8 p.p. limit since midnight');
  }

  return { backing, obligations, coverage, unavailable, alerts, deltaPrevious, deltaMidnight };
}
