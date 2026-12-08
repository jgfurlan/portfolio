import { AnimatePresence, m, useMotionValue, useSpring } from 'motion/react';
import { useRef, useState, type PointerEvent } from 'react';
import { CASE_STUDIES, LAB } from '../data/profile';
import { asset } from '../lib/asset';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { ACCENT_VAR } from './accent';
import { Icon } from './ui/Icon';

interface Row {
  readonly id: string;
  readonly index: string;
  readonly title: string;
  readonly kicker: string;
  readonly context: string;
  readonly period: string;
  readonly accent: keyof typeof ACCENT_VAR;
  readonly preview?: string;
  readonly glyph?: { readonly value: string; readonly label: string };
}

const ROWS: readonly Row[] = [
  ...CASE_STUDIES.map((c) => ({
    id: c.id,
    index: c.index,
    title: c.title,
    kicker: c.kicker,
    context: c.context,
    period: c.period,
    accent: c.accent,
    preview: c.preview,
    glyph:
      c.id === 'pulso'
        ? { value: '120.0%', label: 'coverage, 00h edition' }
        : c.id === 'payments'
          ? { value: '409', label: 'a retry never pays twice' }
          : undefined,
  })),
  {
    id: LAB.id,
    index: LAB.index,
    title: LAB.title,
    kicker: LAB.kicker,
    context: 'Data & BI',
    period: '2019 to now',
    accent: 'foam',
    preview: asset('/images/work/lab-report-synthetic.webp'),
  },
];

export function WorkIndex() {
  const reduced = usePrefersReducedMotion();
  const canHover = useMediaQuery('(hover: hover) and (pointer: fine)');
  const showPreview = canHover && !reduced;
  const [hovered, setHovered] = useState<Row | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.5 });

  const onMove = (event: PointerEvent<HTMLUListElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const left = event.clientX - rect.left;
    const span = previewRef.current?.offsetWidth ?? 0;
    x.set(left + span > rect.width ? left - span : left);
    y.set(event.clientY - rect.top);
  };

  return (
    <div className="relative mt-10">
      <ul
        className="relative border-t border-fg/[0.08]"
        onPointerMove={showPreview ? onMove : undefined}
        onPointerLeave={() => setHovered(null)}
      >
        {ROWS.map((row) => (
          <li key={row.id} className="border-b border-fg/[0.08]" style={{ ['--accent' as string]: ACCENT_VAR[row.accent] }}>
            <a
              href={`#${row.id}`}
              onPointerEnter={() => setHovered(row)}
              onFocus={() => setHovered(null)}
              className="group relative grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 gap-y-1 py-5 outline-offset-[-2px] sm:grid-cols-[3.5rem_1fr_auto] md:grid-cols-[4rem_minmax(0,1.3fr)_minmax(0,1fr)_11rem_2.25rem] md:py-5"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_120%_at_20%_50%,color-mix(in_oklab,var(--accent)_12%,transparent),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
              <span className="font-mono text-xs text-subtle tabular-nums transition-colors duration-300 group-hover:text-(--accent)">
                {row.index}
              </span>
              <span className="display text-[clamp(1.6rem,3.2vw,2.6rem)] leading-[1.05] font-[380] text-fg transition-transform duration-500 ease-[var(--ease-out-expo)] md:group-hover:translate-x-2">
                {row.title}
              </span>
              <span className="col-start-2 text-sm text-subtle md:col-start-auto md:text-[0.9375rem]">{row.kicker}</span>
              <span className="col-start-2 font-mono text-xs text-subtle md:col-start-auto md:text-right">
                {row.context}
                <span className="mx-1.5 text-muted md:hidden">·</span>
                <span className="md:mt-1 md:block">{row.period}</span>
              </span>
              <span className="col-start-3 row-span-2 row-start-1 grid size-9 place-items-center justify-self-end rounded-full border border-fg/10 text-subtle transition-all duration-300 group-hover:border-(--accent) group-hover:bg-(--accent) group-hover:text-night md:col-start-auto md:row-span-1 md:row-start-auto">
                <Icon name="arrow-down" size={15} strokeWidth={2} />
              </span>
            </a>
          </li>
        ))}
      </ul>

      {showPreview ? (
        <m.div
          ref={previewRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-20 hidden w-[22rem] md:block"
          style={{ x: sx, y: sy }}
        >
          <AnimatePresence>
            {hovered ? (
              <m.div
                key={hovered.id}
                className="glass absolute inset-x-10 -top-28 overflow-hidden rounded-2xl p-1.5"
                initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
                animate={{ opacity: 1, scale: 1, rotate: -2 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                style={{ ['--accent' as string]: ACCENT_VAR[hovered.accent] }}
              >
                {hovered.preview ? (
                  <img
                    src={hovered.preview}
                    alt=""
                    className="aspect-[4/3] w-full rounded-xl object-cover object-top"
                    decoding="async"
                  />
                ) : (
                  <div className="grid aspect-[4/3] w-full place-content-center rounded-xl bg-[radial-gradient(80%_80%_at_30%_20%,color-mix(in_oklab,var(--accent)_22%,transparent),transparent_70%),var(--color-surface)] text-center">
                    <span className="display text-5xl font-[380] text-(--accent)">{hovered.glyph?.value}</span>
                    <span className="mt-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-subtle">
                      {hovered.glyph?.label}
                    </span>
                  </div>
                )}
              </m.div>
            ) : null}
          </AnimatePresence>
        </m.div>
      ) : null}
    </div>
  );
}
