import { AnimatePresence, m, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useId, useState, type PointerEvent } from 'react';
import type { Screen } from '../data/profile';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useRovingTabs } from '../hooks/useRovingTabs';
import { useLightbox, type LightboxItem } from './lightbox-context';
import { Icon } from './ui/Icon';

interface ScreenGalleryProps {
  readonly title: string;
  readonly screens: readonly Screen[];
}

/** Wider than this ratio, a screen is letterboxed instead of cropped. */
const CONTAIN_ABOVE = 1.9;

function toLightboxItems(screens: readonly Screen[]): LightboxItem[] {
  return screens.map((s) => ({
    src: s.src,
    alt: s.alt,
    width: s.width,
    height: s.height,
    caption: s.caption,
    label: s.label,
  }));
}

export function ScreenGallery({ title, screens }: ScreenGalleryProps) {
  const [selected, setSelected] = useState(0);
  const baseId = useId();
  const { tabProps } = useRovingTabs(screens.length, selected, setSelected);
  const lightbox = useLightbox();
  const reduced = usePrefersReducedMotion();
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  const tilt = !reduced && finePointer;

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 140, damping: 20, mass: 0.7 };
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [4, -4]), spring);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-5, 5]), spring);

  const screen = screens[selected] ?? screens[0];
  if (!screen) return null;
  const multiple = screens.length > 1;
  const ratio = screen.width / screen.height;
  const fit = ratio > CONTAIN_ABOVE ? 'object-contain object-center p-3 sm:p-5' : 'object-cover object-top';

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!tilt) return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width - 0.5);
    py.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const panelId = `${baseId}-panel`;

  return (
    <div>
      {multiple ? (
        <div
          role="tablist"
          aria-label={`${title} screens`}
          className="no-scrollbar -mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 pb-1"
        >
          {screens.map((s, i) => {
            const isSelected = i === selected;
            return (
              <button
                key={s.id}
                {...tabProps(i)}
                id={`${baseId}-tab-${i}`}
                aria-controls={panelId}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-[0.8125rem] transition-colors duration-300 ${
                  isSelected
                    ? 'border border-fg bg-fg text-night'
                    : 'border border-fg/10 bg-overlay/40 text-subtle hover:border-fg/20 hover:text-fg'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      ) : null}

      <div
        id={panelId}
        role={multiple ? 'tabpanel' : undefined}
        aria-labelledby={multiple ? `${baseId}-tab-${selected}` : undefined}
        style={{ perspective: 1400 }}
      >
        <m.div
          onPointerMove={onMove}
          onPointerLeave={() => {
            px.set(0);
            py.set(0);
          }}
          style={tilt ? { rotateX, rotateY } : undefined}
          className="panel relative overflow-hidden rounded-[1.4rem]"
        >
          <div className="flex items-center gap-3 border-b border-fg/[0.07] bg-deep/40 px-4 py-2.5">
            <span aria-hidden="true" className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-hl-high" />
              <span className="size-2.5 rounded-full bg-hl-high" />
              <span className="size-2.5 rounded-full bg-hl-high" />
            </span>
            <span className="min-w-0 flex-1 truncate text-center font-mono text-[0.6875rem] text-subtle">{screen.chrome}</span>
            <span aria-hidden="true" className="w-[2.6rem]" />
          </div>
          <button
            type="button"
            onClick={() => lightbox.open(toLightboxItems(screens), selected)}
            className="group relative block aspect-[16/10] w-full cursor-zoom-in overflow-hidden bg-deep"
            aria-label={`Open ${screen.label} full screen`}
          >
            <AnimatePresence initial={false}>
              <m.img
                key={screen.id}
                src={screen.src}
                alt={screen.alt}
                width={screen.width}
                height={screen.height}
                loading="lazy"
                decoding="async"
                className={`absolute inset-0 h-full w-full ${fit} transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.015]`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
              />
            </AnimatePresence>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent,rgb(19_17_29/0.85))]"
            />
            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-night/80 px-3 py-1.5 text-xs text-fg ring-1 ring-fg/10 backdrop-blur transition-colors group-hover:bg-overlay">
              <Icon name="expand" size={13} />
              Full screen
            </span>
          </button>
        </m.div>
        <div className="mt-4 flex items-start justify-between gap-6">
          <p className="text-sm leading-relaxed text-subtle">{screen.caption}</p>
          {multiple ? (
            <p className="shrink-0 font-mono text-xs text-subtle tabular-nums">
              {selected + 1} / {screens.length}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
