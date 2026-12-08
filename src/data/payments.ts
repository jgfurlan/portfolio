// The PIX shipping payout flow as three scenarios. The ledger rows are what
// the payouts table holds after each step; there is never more than one row.

export type Actor = 'Client' | 'API' | 'PostgreSQL' | 'PIX provider';
export type StepTone = 'neutral' | 'good' | 'warn' | 'bad';
export type PayoutStatus = 'pending' | 'paid' | 'refused';

export interface PaymentStep {
  readonly actor: Actor;
  readonly title: string;
  readonly detail: string;
  readonly tone: StepTone;
  /** State of the single payout row after this step; null while none exists. */
  readonly payout: PayoutStatus | null;
}

export interface PaymentScenario {
  readonly id: string;
  readonly label: string;
  readonly outcome: string;
  readonly outcomeTone: StepTone;
  readonly steps: readonly PaymentStep[];
}

const request: PaymentStep = {
  actor: 'Client',
  title: 'POST /orders/7Q2/shipping-payout',
  detail: 'The seller asks for the shipping payout of order 7Q2.',
  tone: 'neutral',
  payout: null,
};

const reserve: PaymentStep = {
  actor: 'PostgreSQL',
  title: 'Check and reserve, serialized per order',
  detail: 'One transaction, serialized per order: no payout exists yet, so one is reserved as pending before any provider call.',
  tone: 'neutral',
  payout: 'pending',
};

export const PAYMENT_SCENARIOS: readonly PaymentScenario[] = [
  {
    id: 'settled',
    label: 'Settled',
    outcome: 'Paid exactly once',
    outcomeTone: 'good',
    steps: [
      request,
      reserve,
      {
        actor: 'PIX provider',
        title: 'Transfer confirmed',
        detail: 'The provider answers with a definitive success.',
        tone: 'good',
        payout: 'pending',
      },
      {
        actor: 'PostgreSQL',
        title: 'Payout marked paid',
        detail: 'The reserved row moves from pending to paid.',
        tone: 'good',
        payout: 'paid',
      },
    ],
  },
  {
    id: 'timeout',
    label: 'Timeout + retry',
    outcome: 'Still one payout, waiting for reconciliation',
    outcomeTone: 'warn',
    steps: [
      request,
      reserve,
      {
        actor: 'PIX provider',
        title: 'No answer: timeout',
        detail: 'The outcome is ambiguous: the money may or may not have moved.',
        tone: 'warn',
        payout: 'pending',
      },
      {
        actor: 'API',
        title: 'Keep it pending',
        detail: 'Ambiguous outcomes are never treated as failures. Reconciliation decides.',
        tone: 'warn',
        payout: 'pending',
      },
      {
        actor: 'Client',
        title: 'The seller retries',
        detail: 'Same order, same payout, a second request.',
        tone: 'neutral',
        payout: 'pending',
      },
      {
        actor: 'API',
        title: '409 Conflict',
        detail: 'The check finds the pending payout for this order. No second transfer and no false paid.',
        tone: 'bad',
        payout: 'pending',
      },
    ],
  },
  {
    id: 'refused',
    label: 'Provider refuses',
    outcome: 'Order released, a new attempt is safe',
    outcomeTone: 'neutral',
    steps: [
      request,
      reserve,
      {
        actor: 'PIX provider',
        title: 'Proven refusal',
        detail: 'A definitive rejection: nothing moved.',
        tone: 'bad',
        payout: 'pending',
      },
      {
        actor: 'PostgreSQL',
        title: 'Order released',
        detail: 'Only a proven refusal frees the order for another attempt.',
        tone: 'neutral',
        payout: 'refused',
      },
    ],
  },
];
