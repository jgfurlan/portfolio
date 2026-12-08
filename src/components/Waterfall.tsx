import { m } from 'motion/react';
import { useId, useState } from 'react';
import type { BridgeStep } from '../data/profile';
import { useElementWidth } from '../hooks/useElementWidth';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { formatBRL, formatCompactBR, formatPercentBR, formatSignedBRL } from '../lib/format';

const NOTES: Record<string, { short: string; note: string }> = {
  September: { short: 'Sep', note: 'Revenue of the previous month: the starting point.' },
  Volume: { short: 'Vol.', note: 'More exams of the same kinds, at last month’s mix and prices.' },
  'Exam mix': { short: 'Mix', note: 'The shift between exams with different prices.' },
  Price: { short: 'Price', note: 'Price changes on exams sold in both months.' },
  'New exams': { short: 'New', note: 'Exams sold this month but not last month, new or renamed.' },
  Exited: { short: 'Exited', note: 'Exams sold last month but not this month, dropped or renamed.' },
  Adjustments: { short: 'Adj.', note: 'Value changes with no exam volume behind them. Zero this month.' },
  October: { short: 'Oct', note: 'Revenue of the current month.' },
};

interface Bar {
  readonly step: BridgeStep;
  readonly from: number;
  readonly to: number;
}

function buildBridge(steps: readonly BridgeStep[]): Bar[] {
  let running = 0;
  return steps.map((step) => {
    if (step.kind === 'total') {
      running = step.value;
      return { step, from: 0, to: step.value };
    }
    const from = running;
    running += step.value;
    return { step, from, to: running };
  });
}

const PAD = { top: 26, right: 4, bottom: 6, left: 38 };
const TICK_STEP = 100000;
const R = 4;

/** A bar path with its two data-end corners rounded. */
function barPath(x: number, y0: number, y1: number, width: number): string {
  const top = Math.min(y0, y1);
  const bottom = Math.max(y0, y1);
  const h = bottom - top;
  if (h < 1) return `M${x},${top - 0.75}h${width}v1.5h${-width}z`;
  const r = Math.min(R, h / 2, width / 2);
  return [
    `M${x},${bottom}`,
    `V${top + r}`,
    `Q${x},${top} ${x + r},${top}`,
    `H${x + width - r}`,
    `Q${x + width},${top} ${x + width},${top + r}`,
    `V${bottom}`,
    'Z',
  ].join(' ');
}

const EASE = [0.16, 1, 0.3, 1] as const;

export function Waterfall({ steps }: { readonly steps: readonly BridgeStep[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const reduced = usePrefersReducedMotion();
  const titleId = useId();
  const [plotRef, W] = useElementWidth<HTMLDivElement>(640);
  const H = W < 480 ? 220 : 270;
  const PLOT_W = W - PAD.left - PAD.right;
  const PLOT_H = H - PAD.top - PAD.bottom;
  const labelSize = W < 480 ? 10 : 11;
  const bars = buildBridge(steps);
  const max = Math.max(...bars.map((b) => Math.max(b.from, b.to)), TICK_STEP);
  const yMax = Math.ceil(max / TICK_STEP) * TICK_STEP;
  const ticks = Array.from({ length: yMax / TICK_STEP + 1 }, (_, i) => i * TICK_STEP);
  const y = (v: number) => PAD.top + PLOT_H - (v / yMax) * PLOT_H;
  const band = PLOT_W / bars.length;
  const barW = Math.min(46, band * 0.62);

  const first = bars[0];
  const last = bars[bars.length - 1];
  const change = first && last ? last.to - first.to : 0;
  const activeBar = active === null ? null : bars[active];

  return (
    <figure aria-labelledby={titleId}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <figcaption id={titleId}>
          <span className="block text-[0.9375rem] font-medium text-fg">Revenue bridge, September to October</span>
          <span className="mt-0.5 block text-xs text-subtle">Synthetic BRL, computed by the lab’s own bridge code</span>
        </figcaption>
        <div role="group" aria-label="Bridge view" className="flex rounded-full bg-deep/60 p-0.5 ring-1 ring-fg/[0.07]">
          {(['chart', 'table'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`rounded-full px-3 py-1 text-xs capitalize transition-colors ${
                view === v ? 'bg-overlay text-fg' : 'text-subtle hover:text-fg'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 min-h-[3.25rem] rounded-xl bg-deep/50 px-3.5 py-2.5 ring-1 ring-fg/[0.06]" aria-live="polite">
        {activeBar ? (
          <>
            <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
              <span className="font-medium text-fg">{activeBar.step.label}</span>
              <span className="font-mono text-fg tabular-nums">
                {activeBar.step.kind === 'total' ? formatBRL(activeBar.step.value) : formatSignedBRL(activeBar.step.value)}
              </span>
              {activeBar.step.kind === 'delta' ? (
                <span className="font-mono text-xs text-subtle tabular-nums">running total {formatBRL(activeBar.to)}</span>
              ) : null}
            </p>
            <p className="mt-0.5 text-xs text-subtle">{NOTES[activeBar.step.label]?.note}</p>
          </>
        ) : (
          <>
            <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
              <span className="font-medium text-fg">Change of the month</span>
              <span className="font-mono text-fg tabular-nums">{formatSignedBRL(change)}</span>
              {first ? (
                <span className="font-mono text-xs text-subtle tabular-nums">{formatPercentBR(change / first.to, true)}</span>
              ) : null}
            </p>
            <p className="mt-0.5 text-xs text-subtle">
              <span className="hidden [@media(hover:hover)]:inline">Hover or focus a bar to see what it measures.</span>
              <span className="[@media(hover:hover)]:hidden">Tap a bar to see what it measures.</span>
            </p>
          </>
        )}
      </div>

      {view === 'chart' ? (
        // One trigger for the whole plot, so every bar draws in sequence once the chart is in view.
        <m.div
          ref={plotRef}
          className="mt-3"
          initial={reduced ? false : 'hidden'}
          whileInView={reduced ? undefined : 'shown'}
          viewport={{ once: true, amount: 0.4 }}
        >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            width={W}
            height={H}
            className="block h-auto w-full overflow-visible"
            role="group"
            aria-label="Revenue bridge bars"
          >
            {ticks.map((t) => (
              <g key={t} aria-hidden="true">
                <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="stroke-fg/[0.07]" strokeWidth={1} />
                <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={labelSize} className="fill-subtle font-mono">
                  {formatCompactBR(t)}
                </text>
              </g>
            ))}

            {bars.map((bar, i) => {
              const cx = PAD.left + band * i + band / 2;
              const x = cx - barW / 2;
              const next = bars[i + 1];
              const isTotal = bar.step.kind === 'total';
              const negative = bar.step.value < 0;
              const tone = isTotal ? 'fill-subtle' : negative ? 'fill-love' : bar.step.value === 0 ? 'fill-hl-high' : 'fill-foam';
              const labelY = negative ? y(bar.from) - 8 : y(bar.to) - 8;
              const dim = active !== null && active !== i;
              const value = isTotal ? formatBRL(bar.step.value) : formatSignedBRL(bar.step.value);
              return (
                <g
                  key={bar.step.label}
                  tabIndex={0}
                  role="img"
                  aria-label={`${bar.step.label}: ${value}`}
                  // A mouse previews on hover; a tap toggles on release, which a scroll gesture never reaches.
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') setActive(i);
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType === 'mouse') setActive(null);
                  }}
                  onPointerUp={(event) => {
                    if (event.pointerType !== 'mouse') setActive((current) => (current === i ? null : i));
                  }}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className="cursor-default outline-none [&:focus-visible>rect:first-child]:stroke-iris"
                >
                  <rect
                    x={PAD.left + band * i + 1}
                    y={PAD.top - 20}
                    width={band - 2}
                    height={PLOT_H + 20}
                    rx={8}
                    className={`fill-fg/[0.035] stroke-transparent transition-opacity duration-200 ${active === i ? 'opacity-100' : 'opacity-0'}`}
                    strokeWidth={1.5}
                  />
                  {next && next.step.kind === 'delta' ? (
                    <line
                      aria-hidden="true"
                      x1={x + barW}
                      x2={PAD.left + band * (i + 1) + band / 2 - barW / 2}
                      y1={y(bar.to)}
                      y2={y(bar.to)}
                      className="stroke-fg/25"
                      strokeDasharray="3 3"
                      strokeWidth={1}
                    />
                  ) : null}
                  <m.path
                    data-noscript-reveal
                    d={barPath(x, y(bar.from), y(bar.to), barW)}
                    className={`${tone} transition-opacity duration-300`}
                    style={{ opacity: dim ? 0.4 : 1, transformBox: 'fill-box', transformOrigin: negative ? 'top' : 'bottom' }}
                    variants={{
                      hidden: { scaleY: 0 },
                      shown: { scaleY: 1, transition: { duration: 0.9, delay: 0.08 * i, ease: EASE } },
                    }}
                  />
                  <text
                    aria-hidden="true"
                    x={cx}
                    y={labelY}
                    textAnchor="middle"
                    fontSize={labelSize}
                    className={`fill-fg font-mono tabular-nums ${dim ? 'opacity-50' : ''}`}
                  >
                    {formatCompactBR(bar.step.value, !isTotal)}
                  </text>
                </g>
              );
            })}
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(0)}
              y2={y(0)}
              className="stroke-fg/20"
              strokeWidth={1}
              aria-hidden="true"
            />
          </svg>
          <div
            aria-hidden="true"
            className="grid text-center text-[0.6875rem] leading-tight text-subtle"
            style={{
              gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))`,
              marginLeft: `${(PAD.left / W) * 100}%`,
              marginRight: `${(PAD.right / W) * 100}%`,
            }}
          >
            {bars.map((bar) => (
              <span key={bar.step.label} className="px-0.5 pt-1">
                <span className="sm:hidden">{NOTES[bar.step.label]?.short ?? bar.step.label}</span>
                <span className="hidden sm:inline">{bar.step.label}</span>
              </span>
            ))}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-subtle" aria-label="Legend">
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-subtle" />
              Month total
            </li>
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-foam" />
              Increase (+)
            </li>
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-love" />
              Decrease (-)
            </li>
          </ul>
        </m.div>
      ) : (
        <table className="mt-3 w-full text-left text-sm">
          <caption className="sr-only">Revenue bridge from September to October, synthetic BRL</caption>
          <thead>
            <tr className="border-b border-fg/[0.08] text-xs text-subtle">
              <th scope="col" className="py-2 font-normal">
                Step
              </th>
              <th scope="col" className="py-2 text-right font-normal">
                Value
              </th>
              <th scope="col" className="py-2 text-right font-normal">
                Running total
              </th>
            </tr>
          </thead>
          <tbody>
            {bars.map((bar) => (
              <tr key={bar.step.label} className="border-b border-fg/[0.05]">
                <th scope="row" className="py-2 font-normal text-fg">
                  {bar.step.label}
                </th>
                <td className="py-2 text-right font-mono text-fg tabular-nums">
                  {bar.step.kind === 'total' ? formatBRL(bar.step.value) : formatSignedBRL(bar.step.value)}
                </td>
                <td className="py-2 text-right font-mono text-subtle tabular-nums">{formatBRL(bar.to)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </figure>
  );
}
