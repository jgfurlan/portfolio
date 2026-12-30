import { AnimatePresence, m, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useId, useState, type PointerEvent } from 'react';
import type { GlossaryEntry, Screen } from '../data/profile';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useRovingTabs } from '../hooks/useRovingTabs';
import { useLightbox, type LightboxItem } from './lightbox-context';
import { Icon } from './ui/Icon';

interface ScreenGalleryProps {
  readonly title: string;
  readonly screens: readonly Screen[];
}

/** Wider than this ratio, a screen is letterboxed on larger screens instead of cropped. */
const CONTAIN_ABOVE = 1.9;

/** Below Tailwind's sm breakpoint, phones get the focal crop. */
const MOBILE_CROP_MEDIA = '(max-width: 639px)';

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

function Glossary({ entries }: { readonly entries: readonly GlossaryEntry[] }) {
  return (
    <div className="mt-3 rounded-xl bg-deep/40 px-3.5 py-2.5 ring-1 ring-fg/[0.06]">
      <p className="eyebrow text-[0.625rem] text-subtle">Screen text in English</p>
      {/* Two aligned columns on phones, a flowing list where there is room. */}
      <dl className="mt-1.5 grid grid-cols-[minmax(0,auto)_minmax(7.5rem,1fr)] gap-x-3 gap-y-1 text-xs leading-relaxed sm:flex sm:flex-wrap sm:gap-x-5">
        {entries.map(([ptBR, en, scope]) => (
          <div key={ptBR} className={`${scope === 'wide' ? 'hidden' : 'contents'} sm:flex sm:items-baseline sm:gap-x-1.5`}>
            <dt lang="pt-BR" className="text-subtle">
              {ptBR}
            </dt>
            <dd className="flex gap-1.5 text-fg/90">
              <span aria-hidden="true" className="text-muted">
                →
              </span>
              <span>{en}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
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
  const fit =
    ratio > CONTAIN_ABOVE
      ? 'object-cover object-top sm:object-contain sm:object-center sm:p-5'
      : 'object-cover object-top';
  const openFullScreen = () => lightbox.open(toLightboxItems(screens), selected);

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
            <button
              type="button"
              onClick={openFullScreen}
              className="-my-1 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-overlay/70 px-2.5 py-1 text-xs text-fg ring-1 ring-fg/10 transition-colors hover:bg-overlay hover:ring-fg/20"
            >
              <Icon name="expand" size={12} />
              Full screen
              <span className="sr-only"> view of {screen.label}</span>
            </button>
          </div>
          {/* A pointer shortcut to the full screen view; keyboard users have the button in the window bar above. */}
          <div
            onClick={openFullScreen}
            className="group relative aspect-[4/3] w-full cursor-zoom-in overflow-hidden bg-deep sm:aspect-[16/10]"
          >
            <AnimatePresence initial={false}>
              <m.picture
                key={screen.id}
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
              >
                <source
                  media={MOBILE_CROP_MEDIA}
                  srcSet={screen.mobile.src}
                  width={screen.mobile.width}
                  height={screen.mobile.height}
                />
                <img
                  src={screen.src}
                  alt={screen.alt}
                  width={screen.width}
                  height={screen.height}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full ${fit} transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.015]`}
                />
              </m.picture>
            </AnimatePresence>
          </div>
        </m.div>

        <div className="mt-3 flex items-start justify-between gap-6">
          <p className="text-sm leading-relaxed text-subtle">{screen.caption}</p>
          {multiple ? (
            <p className="shrink-0 font-mono text-xs text-subtle tabular-nums">
              {selected + 1} / {screens.length}
            </p>
          ) : null}
        </div>
        {screen.glossary ? <Glossary entries={screen.glossary} /> : null}
      </div>
    </div>
  );
}
