import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { canRunDecorativeWebGL, whenIdle } from '../lib/webgl';
import type { SilkScene } from '../lib/silkScene';

/**
 * Decorative hero background. A static Rosé Pine gradient is always painted;
 * the WebGL silk loads lazily after the page is idle, renders at a capped
 * pixel ratio, pauses offscreen and in hidden tabs, and never starts for
 * reduced motion, Save-Data or low-end devices.
 */
export function HeroCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return undefined;
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas || !canRunDecorativeWebGL()) return undefined;

    let scene: SilkScene | null = null;
    let disposed = false;
    let inView = true;
    const cleanups: (() => void)[] = [];

    const sync = () => scene?.setRunning(inView && document.visibilityState === 'visible');

    const start = async () => {
      const { createSilkScene } = await import('../lib/silkScene');
      if (disposed) return;
      const small = window.innerWidth < 768;
      scene = createSilkScene(canvas, {
        maxDpr: small ? 1.25 : 1.5,
        segments: small ? [110, 70] : [170, 104],
        onFirstFrame: () => setReady(true),
      });
      if (!scene) return;
      const s = scene;

      const resize = () => s.resize(host.clientWidth, host.clientHeight);
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);
      cleanups.push(() => ro.disconnect());

      const io = new IntersectionObserver(
        ([entry]) => {
          inView = entry?.isIntersecting ?? true;
          sync();
        },
        { threshold: 0 },
      );
      io.observe(host);
      cleanups.push(() => io.disconnect());

      document.addEventListener('visibilitychange', sync);
      cleanups.push(() => document.removeEventListener('visibilitychange', sync));

      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const onPointer = (event: PointerEvent) => {
          const rect = host.getBoundingClientRect();
          s.setPointer(((event.clientX - rect.left) / rect.width) * 2 - 1, ((event.clientY - rect.top) / rect.height) * 2 - 1);
        };
        window.addEventListener('pointermove', onPointer, { passive: true });
        cleanups.push(() => window.removeEventListener('pointermove', onPointer));
      }

      sync();
    };

    const cancelIdle = whenIdle(() => {
      start().catch(() => undefined);
    });

    return () => {
      disposed = true;
      cancelIdle();
      cleanups.forEach((fn) => fn());
      scene?.dispose();
      scene = null;
      setReady(false);
    };
  }, [reduced]);

  return (
    <div ref={hostRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(60%_55%_at_78%_38%,rgb(196_167_231/0.20),transparent_70%),radial-gradient(45%_45%_at_95%_85%,rgb(235_188_186/0.14),transparent_70%),radial-gradient(55%_50%_at_55%_105%,rgb(49_116_143/0.32),transparent_70%)]" />
      <canvas
        ref={canvasRef}
        data-testid="hero-canvas"
        className={`absolute inset-0 h-full w-full transition-opacity duration-[1600ms] ease-out ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(25_23_36/0.35)_0%,transparent_30%,transparent_62%,var(--color-night)_100%)]" />
      <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgb(25_23_36/0.88)_0%,rgb(25_23_36/0.55)_38%,transparent_62%)] lg:block" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(25_23_36/0.55)_0%,rgb(25_23_36/0.15)_60%,transparent_100%)] lg:hidden" />
    </div>
  );
}
