import { m, useMotionValue, useSpring, useTransform } from 'motion/react';
import type { PointerEvent } from 'react';
import { PROFILE } from '../data/profile';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export const PORTRAIT_SIZES = '(min-width: 1024px) 420px, 78vw';

export function Portrait() {
  const reduced = usePrefersReducedMotion();
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  const tilt = !reduced && finePointer;

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 160, damping: 18, mass: 0.6 };
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [7, -7]), spring);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-9, 9]), spring);
  const glareX = useTransform(px, [-0.5, 0.5], ['20%', '80%']);
  const glareY = useTransform(py, [-0.5, 0.5], ['15%', '85%']);
  const glare = useTransform(
    [glareX, glareY],
    ([x, y]) => `radial-gradient(60% 50% at ${String(x)} ${String(y)}, rgb(235 188 186 / 0.22), transparent 70%)`,
  );

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!tilt) return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width - 0.5);
    py.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <figure className="relative mx-auto w-full max-w-[min(78vw,420px)] lg:max-w-[420px]" style={{ perspective: 1100 }}>
      <div
        aria-hidden="true"
        className="absolute -inset-10 -z-10 rounded-[3rem] bg-[radial-gradient(50%_50%_at_50%_50%,rgb(196_167_231/0.28),transparent_70%)] blur-2xl"
      />
      <m.div
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={tilt ? { rotateX, rotateY } : undefined}
        className="preserve-3d relative rounded-[2rem] p-2 glass"
      >
        <div className="relative overflow-hidden rounded-[1.6rem] bg-overlay">
          <img
            src={PROFILE.portrait.src}
            srcSet={PROFILE.portrait.srcSet}
            sizes={PORTRAIT_SIZES}
            width={PROFILE.portrait.width}
            height={PROFILE.portrait.height}
            alt={PROFILE.portrait.alt}
            fetchPriority="high"
            decoding="async"
            className="block aspect-[4/5] h-auto w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgb(25_23_36/0.78)_100%)]"
          />
          {tilt ? (
            <m.div aria-hidden="true" className="absolute inset-0 mix-blend-soft-light" style={{ backgroundImage: glare }} />
          ) : null}
          <figcaption className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 text-[0.8125rem] leading-snug text-fg/90">
            <span className="max-w-[15rem]">In front of Laboratório Furlan, where my data work started.</span>
          </figcaption>
        </div>
      </m.div>

      <div
        className="glass-solid absolute -left-4 top-8 hidden items-center gap-3 rounded-2xl px-3.5 py-2.5 sm:flex lg:-left-10"
        style={{ transform: 'translateZ(40px)' }}
      >
        <span className="relative flex size-2.5">
          <span className="absolute inset-0 rounded-full bg-foam animate-pulse-dot" />
          <span className="relative size-2.5 rounded-full bg-foam" />
        </span>
        <span className="text-xs leading-tight">
          <span className="block text-subtle">Currently</span>
          <span className="block font-medium text-fg">{PROFILE.company}</span>
        </span>
      </div>

      <div className="glass-solid absolute -right-3 bottom-20 hidden rounded-2xl px-3.5 py-2.5 sm:block lg:-right-8">
        <span className="block font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-subtle">{PROFILE.timezone}</span>
        <span className="block text-xs font-medium text-fg">{PROFILE.english.replace(' (C1/C2)', '')}</span>
      </div>
    </figure>
  );
}
