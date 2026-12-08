import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { PAYMENT_SCENARIOS, type PayoutStatus, type StepTone } from '../data/payments';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useRovingTabs } from '../hooks/useRovingTabs';
import { Icon } from './ui/Icon';

const STEP_MS = 900;

const subscribeNever = () => () => undefined;
const hasObserver = () => typeof IntersectionObserver !== 'undefined';

const TONE_TEXT: Record<StepTone, string> = {
  neutral: 'text-fg',
  good: 'text-foam',
  warn: 'text-gold',
  bad: 'text-love',
};

const TONE_DOT: Record<StepTone, string> = {
  neutral: 'bg-subtle',
  good: 'bg-foam',
  warn: 'bg-gold',
  bad: 'bg-love',
};

const STATUS_STYLE: Record<PayoutStatus, string> = {
  pending: 'bg-gold/12 text-gold ring-gold/30',
  paid: 'bg-foam/12 text-foam ring-foam/30',
  refused: 'bg-love/12 text-love ring-love/30',
};

/** `wide` puts the ledger and the outcome beside the steps when there is room. */
export function IdempotencyLab({ wide = false }: { readonly wide?: boolean }) {
  const reduced = usePrefersReducedMotion();
  const canObserve = useSyncExternalStore(subscribeNever, hasObserver, () => false);
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [run, setRun] = useState(0);
  const [progress, setProgress] = useState<{ key: string; step: number }>({ key: '', step: 0 });
  const [armed, setArmed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const play = () => {
    setArmed(true);
    setRun((r) => r + 1);
  };
  const { tabProps } = useRovingTabs(PAYMENT_SCENARIOS.length, scenarioIndex, (i) => {
    setScenarioIndex(i);
    play();
  });

  const scenario = PAYMENT_SCENARIOS[scenarioIndex] ?? PAYMENT_SCENARIOS[0];
  const total = scenario?.steps.length ?? 0;
  const runKey = `${scenarioIndex}:${run}`;
  const animate = !reduced && canObserve;
  const visible = animate ? (progress.key === runKey ? progress.step : 0) : total;

  // Start playing the first time the demo scrolls into view.
  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setArmed(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!animate || !armed) return undefined;
    let step = 0;
    const tick = () => {
      step += 1;
      setProgress({ key: runKey, step });
      if (step < total) timer = setTimeout(tick, STEP_MS);
    };
    let timer = setTimeout(tick, 250);
    return () => clearTimeout(timer);
  }, [animate, armed, runKey, total]);

  if (!scenario) return null;
  const shown = Math.max(visible, 0);
  const payout = shown > 0 ? (scenario.steps[shown - 1]?.payout ?? null) : null;
  const done = shown >= total;

  return (
    <div ref={rootRef} className="panel overflow-hidden rounded-[1.4rem]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fg/[0.07] bg-deep/40 px-4 py-2.5">
        <span className="font-mono text-[0.75rem] text-subtle">PIX shipping payout · order 7Q2</span>
        <button
          type="button"
          onClick={play}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[0.6875rem] text-subtle ring-1 ring-fg/10 transition-colors hover:text-fg hover:ring-fg/25"
        >
          <Icon name="replay" size={12} />
          Replay
        </button>
      </div>

      <div className={`px-4 pt-4 sm:px-5 ${wide ? 'lg:px-6' : ''}`}>
        <div role="tablist" aria-label="Payout scenarios" className="grid grid-cols-3 gap-1.5 rounded-2xl bg-deep/50 p-1">
          {PAYMENT_SCENARIOS.map((s, i) => (
            <button
              key={s.id}
              {...tabProps(i)}
              id={`${baseId}-tab-${i}`}
              aria-controls={`${baseId}-panel`}
              className={`rounded-xl px-2 py-2 text-[0.8125rem] leading-tight transition-colors duration-300 ${
                i === scenarioIndex ? 'bg-overlay text-fg ring-1 ring-fg/10' : 'text-subtle hover:text-fg'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${scenarioIndex}`}
        className={`px-4 py-5 sm:px-5 ${wide ? 'lg:grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-8 lg:px-6' : ''}`}
      >
        <ol className="relative space-y-1">
          {scenario.steps.map((step, i) => {
            const reached = i < shown;
            const current = i === shown - 1 && !done;
            return (
              <li
                key={`${scenario.id}-${i}`}
                aria-current={current ? 'step' : undefined}
                className={`relative grid grid-cols-[1.25rem_1fr] gap-3 rounded-xl px-2 py-2.5 transition-[opacity,background-color] duration-500 ${
                  reached ? 'opacity-100' : 'opacity-30'
                } ${current ? 'bg-fg/[0.04]' : ''}`}
              >
                <span className="relative flex justify-center pt-1">
                  <span className={`size-2 rounded-full ${reached ? TONE_DOT[step.tone] : 'bg-hl-high'}`} />
                  {i < scenario.steps.length - 1 ? (
                    <span aria-hidden="true" className="absolute top-5 -bottom-4 w-px bg-fg/10" />
                  ) : null}
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-subtle">{step.actor}</span>
                  <span className={`mt-0.5 block text-[0.9375rem] font-medium ${TONE_TEXT[step.tone]}`}>{step.title}</span>
                  <span className="mt-0.5 block text-[0.8125rem] leading-relaxed text-subtle">{step.detail}</span>
                </span>
              </li>
            );
          })}
        </ol>

        <div
          className={`mt-5 grid gap-3 sm:grid-cols-2 sm:items-stretch ${
            wide ? 'lg:mt-1 lg:grid-cols-1 lg:content-start lg:items-start' : ''
          }`}
        >
          <div className="rounded-xl border border-fg/[0.07] bg-deep/50 p-3.5 font-mono text-[0.75rem]">
            <p className="text-subtle">payouts where order = 7Q2</p>
            <div className="mt-2 flex min-h-7 items-center gap-3 text-fg">
              {payout ? (
                <>
                  <span className="tabular-nums">1 row</span>
                  <span className={`rounded-md px-2 py-0.5 ring-1 ${STATUS_STYLE[payout]}`}>{payout}</span>
                </>
              ) : (
                <span className="text-subtle">0 rows</span>
              )}
            </div>
          </div>
          <div
            className={`flex items-center rounded-xl border px-4 py-3 text-[0.8125rem] font-medium transition-opacity duration-500 ${
              done ? 'opacity-100' : 'opacity-0'
            } ${
              scenario.outcomeTone === 'good'
                ? 'border-foam/25 bg-foam/[0.07] text-foam'
                : scenario.outcomeTone === 'warn'
                  ? 'border-gold/25 bg-gold/[0.07] text-gold'
                  : 'border-fg/10 bg-overlay/40 text-fg'
            }`}
            aria-live="polite"
          >
            {done ? scenario.outcome : ''}
          </div>
        </div>
      </div>
    </div>
  );
}
