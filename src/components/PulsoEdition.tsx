import { AnimatePresence, m } from 'motion/react';
import { useId, useState } from 'react';
import { PULSO_EDITIONS, summarize, type PulsoEditionData } from '../data/pulso';
import { useRovingTabs } from '../hooks/useRovingTabs';
import { formatPercent, formatPoints } from '../lib/format';

const usd = (value: number) => `US$ ${value.toLocaleString('en-US')}`;

type SlotState = 'ok' | 'alert' | 'unavailable';

function slotState(index: number): SlotState {
  const summary = summarize(PULSO_EDITIONS, index);
  if (summary.coverage === null) return 'unavailable';
  return summary.alerts.length > 0 ? 'alert' : 'ok';
}

const SLOT_DOT: Record<SlotState, string> = {
  ok: 'bg-foam',
  alert: 'bg-love',
  unavailable: 'bg-gold',
};

const SLOT_STATES = PULSO_EDITIONS.map((_, i) => slotState(i));

export function PulsoEdition() {
  const [selected, setSelected] = useState(0);
  const { tabProps } = useRovingTabs(PULSO_EDITIONS.length, selected, setSelected);
  const baseId = useId();
  const edition = PULSO_EDITIONS[selected] ?? PULSO_EDITIONS[0];
  if (!edition) return null;
  const summary = summarize(PULSO_EDITIONS, selected);
  const state = SLOT_STATES[selected] ?? 'ok';

  return (
    <div className="panel overflow-hidden rounded-[1.4rem]">
      <div className="flex items-center justify-between gap-3 border-b border-fg/[0.07] bg-deep/40 px-4 py-2.5">
        <span className="font-mono text-[0.75rem] text-subtle">
          <span className="text-muted" aria-hidden="true">
            #
          </span>
          leadership-pulse
        </span>
        <span className="rounded-full bg-gold/12 px-2.5 py-1 font-mono text-[0.6875rem] text-gold ring-1 ring-gold/25">
          Synthetic edition
        </span>
      </div>

      <div className="border-b border-fg/[0.06] px-4 pt-4 pb-3 sm:px-5">
        <p id={`${baseId}-label`} className="eyebrow text-subtle">
          Editions today, BRT
        </p>
        <div role="tablist" aria-labelledby={`${baseId}-label`} className="mt-3 grid grid-cols-6 gap-1.5">
          {PULSO_EDITIONS.map((e, i) => {
            const isSelected = i === selected;
            const s = SLOT_STATES[i] ?? 'ok';
            return (
              <button
                key={e.slot}
                {...tabProps(i)}
                id={`${baseId}-tab-${i}`}
                aria-controls={`${baseId}-panel`}
                aria-label={`${e.slot} edition${s === 'alert' ? ', with alerts' : s === 'unavailable' ? ', source unavailable' : ''}`}
                className={`relative flex flex-col items-center gap-1.5 rounded-xl border py-2 font-mono text-[0.75rem] tabular-nums transition-colors duration-300 ${
                  isSelected
                    ? 'border-foam/40 bg-foam/10 text-fg'
                    : 'border-fg/[0.07] bg-overlay/30 text-subtle hover:border-fg/20 hover:text-fg'
                }`}
              >
                {e.slot}
                <span aria-hidden="true" className={`size-1.5 rounded-full ${SLOT_DOT[s]}`} />
              </button>
            );
          })}
        </div>
      </div>

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${selected}`}
        className="relative min-h-[27rem] px-4 py-5 sm:px-5"
      >
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={edition.slot}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3"
          >
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-lg bg-[linear-gradient(135deg,var(--color-foam),var(--color-pine))] font-display text-lg font-semibold text-night"
            >
              P
            </span>
            <div className="min-w-0">
              <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-semibold text-fg">Pulso</span>
                <span className="rounded bg-overlay px-1.5 py-px font-mono text-[0.625rem] text-subtle">APP</span>
                <span className="font-mono text-xs text-subtle">{edition.time}</span>
              </p>
              <p className="mt-1 text-[0.9375rem] text-fg">
                <span className="font-semibold">Cash &amp; coverage</span>
                <span className="text-subtle"> · {edition.slot} edition</span>
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1 sm:col-start-2">
              <EditionBody edition={edition} summary={summary} state={state} />
            </div>
          </m.div>
        </AnimatePresence>
      </div>

      <p className="border-t border-fg/[0.06] px-4 py-3 text-xs leading-relaxed text-subtle sm:px-5">
        Synthetic values and illustrative alert thresholds. The real edition posts to Slack six times a day and is computed from live sources.
      </p>
    </div>
  );
}

interface EditionBodyProps {
  readonly edition: PulsoEditionData;
  readonly summary: ReturnType<typeof summarize>;
  readonly state: SlotState;
}

function EditionBody({ edition, summary, state }: EditionBodyProps) {
  const { hot, cold, pix } = edition.backing;
  const max = Math.max(summary.backing ?? 0, summary.obligations);
  const coverageTone = state === 'alert' ? 'text-love' : state === 'unavailable' ? 'text-gold' : 'text-foam';

  return (
    <div className="mt-4 space-y-4">
      <div className="rounded-xl border border-fg/[0.07] bg-deep/40 p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs text-subtle">Coverage, backing over client obligations</p>
            <p className={`display mt-1 text-[2.6rem] leading-none font-[400] tabular-nums ${coverageTone}`}>
              {summary.coverage === null ? 'Unavailable' : formatPercent(summary.coverage)}
            </p>
          </div>
          {summary.coverage !== null ? (
            <div className="flex flex-wrap gap-1.5 font-mono text-[0.6875rem] tabular-nums">
              {summary.deltaPrevious !== null ? (
                <span className="rounded-md bg-overlay px-2 py-1 text-subtle">vs previous {formatPoints(summary.deltaPrevious)}</span>
              ) : null}
              {summary.deltaMidnight !== null ? (
                <span className="rounded-md bg-overlay px-2 py-1 text-subtle">vs 00h {formatPoints(summary.deltaMidnight)}</span>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="mt-4 space-y-2" aria-hidden="true">
          <Bar label="Backing" value={summary.backing} max={max} tone="bg-foam" />
          <Bar label="Obligations" value={summary.obligations} max={max} tone="bg-iris" />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Ledger
          title="Backing"
          rows={[
            ['Hot wallets', hot],
            ['Cold wallets', cold],
            ['PIX pool', pix],
          ]}
          total={summary.backing}
        />
        <Ledger
          title="Client obligations"
          rows={[
            ['Client wallets', edition.obligations.wallets],
            ['Prediction wallets', edition.obligations.prediction],
            ['Points liability', edition.obligations.points],
          ]}
          total={summary.obligations}
        />
      </div>

      <p className="text-xs text-subtle">
        House treasury, kept apart from coverage: <span className="font-mono text-fg">{usd(edition.treasury)}</span>
      </p>

      {summary.unavailable.length > 0 ? (
        <p className="rounded-xl border border-gold/25 bg-gold/[0.07] px-3.5 py-3 text-[0.8125rem] leading-relaxed text-fg">
          <span className="font-semibold text-gold">Source unavailable: </span>
          {summary.unavailable.join(', ')} did not answer after retries. Partial totals are not published, and
          missing is never shown as zero.
        </p>
      ) : null}

      {summary.alerts.length > 0 ? (
        <ul className="space-y-1.5" aria-label="Alerts">
          {summary.alerts.map((alert) => (
            <li
              key={alert}
              className="rounded-xl border border-love/25 bg-love/[0.07] px-3.5 py-2.5 text-[0.8125rem] text-fg"
            >
              <span className="font-semibold text-love">Alert: </span>
              {alert}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Bar({ label, value, max, tone }: { label: string; value: number | null; max: number; tone: string }) {
  const width = value === null || max === 0 ? 0 : (value / max) * 100;
  return (
    <div className="grid grid-cols-[5.5rem_1fr] items-center gap-3">
      <span className="text-[0.6875rem] text-subtle">{label}</span>
      <span className="relative h-2 overflow-hidden rounded-full bg-overlay">
        {value === null ? (
          <span className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgb(246_193_119/0.35)_0_6px,transparent_6px_12px)]" />
        ) : (
          <span
            className={`absolute inset-y-0 left-0 rounded-full ${tone} transition-[width] duration-700 ease-[var(--ease-out-expo)]`}
            style={{ width: `${width}%` }}
          />
        )}
      </span>
    </div>
  );
}

function Ledger({
  title,
  rows,
  total,
}: {
  title: string;
  rows: readonly (readonly [string, number | null])[];
  total: number | null;
}) {
  return (
    <div className="rounded-xl border border-fg/[0.07] bg-overlay/25 p-3.5">
      <p className="eyebrow text-[0.65rem] text-subtle">{title}</p>
      <dl className="mt-2.5 space-y-1.5 text-[0.8125rem]">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-3">
            <dt className="text-subtle">{label}</dt>
            <dd className={`font-mono tabular-nums ${value === null ? 'text-gold' : 'text-fg'}`}>
              {value === null ? 'unavailable' : usd(value)}
            </dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-3 border-t border-fg/[0.07] pt-1.5">
          <dt className="font-medium text-fg">Total</dt>
          <dd className={`font-mono tabular-nums ${total === null ? 'text-gold' : 'text-fg'}`}>
            {total === null ? 'not published' : usd(total)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
