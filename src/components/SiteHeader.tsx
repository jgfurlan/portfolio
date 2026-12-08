import { AnimatePresence, m, useScroll, useSpring } from 'motion/react';
import { useEffect, useId, useRef, useState } from 'react';
import { NAV, PROFILE } from '../data/profile';
import { useActiveSection } from '../hooks/useActiveSection';
import { useIsClient } from '../hooks/useIsClient';
import { Icon } from './ui/Icon';

const SECTION_IDS = NAV.map((item) => item.id);

export function SiteHeader() {
  const active = useActiveSection(SECTION_IDS);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const isClient = useIsClient();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <a
        href="#main"
        className="sr-only-focusable absolute left-4 top-4 z-10 rounded-full bg-rose px-4 py-2 text-sm font-medium text-night"
      >
        Skip to content
      </a>
      <nav
        aria-label="Primary"
        className={`relative mx-auto flex max-w-[1180px] items-center gap-2 rounded-full py-2 pr-2 pl-2.5 transition-[background-color,box-shadow,border-color] duration-500 ${
          scrolled || open ? 'glass-nav' : 'border border-transparent'
        }`}
      >
        <a href="#top" className="group flex items-center gap-2.5 rounded-full pr-3">
          <span aria-hidden="true" className="relative grid size-9 place-items-center rounded-full bg-overlay ring-1 ring-fg/10">
            <span className="display text-[0.95rem] leading-none font-[520] tracking-[-0.04em] text-gradient">JF</span>
          </span>
          <span className="text-[0.9375rem] font-medium tracking-tight text-fg">
            {PROFILE.shortName}
            <span className="sr-only">, back to top</span>
          </span>
        </a>

        <ul className="ml-auto hidden items-center gap-0.5 md:flex">
          {NAV.filter((item) => item.id !== 'contact').map((item) => {
            const isActive = active === item.id;
            return (
              <li key={item.id} className="relative">
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 rounded-full bg-fg/[0.08] ring-1 ring-fg/10 transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)] ${
                    isActive ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
                  }`}
                />
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative block rounded-full px-3.5 py-2 text-sm transition-colors duration-300 ${
                    isActive ? 'text-fg' : 'text-subtle hover:text-fg'
                  }`}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>

        <a
          href="#contact"
          className="ml-auto hidden items-center gap-2 rounded-full bg-rose px-4 py-2 text-sm font-medium text-night transition-[transform,background-color] duration-300 hover:bg-[#f1cdcb] active:scale-[0.98] md:ml-2 md:inline-flex"
        >
          Get in touch
          <Icon name="arrow-up-right" size={15} strokeWidth={2} />
        </a>

        <button
          ref={toggleRef}
          type="button"
          className="ml-auto inline-flex size-10 items-center justify-center rounded-full bg-overlay/80 text-fg ring-1 ring-fg/10 md:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name={open ? 'close' : 'menu'} size={18} />
        </button>

        {/* Client only: the prerendered page has no scroll position to report. */}
        {isClient ? (
          <m.span
            aria-hidden="true"
            className="absolute inset-x-6 -bottom-px h-px origin-left bg-gradient-to-r from-rose via-iris to-foam"
            style={{ scaleX: progress, opacity: scrolled ? 0.9 : 0 }}
          />
        ) : null}
      </nav>

      <AnimatePresence>
        {open ? (
          <m.div
            key="scrim"
            aria-hidden="true"
            className="fixed inset-0 -z-10 bg-deep/70 backdrop-blur-md md:hidden"
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
          />
        ) : null}
        {open ? (
          <m.div
            key="menu"
            id={menuId}
            className="menu-panel mx-auto mt-2 max-w-[1180px] overflow-hidden rounded-3xl md:hidden"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <ul className="p-2">
              {NAV.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => setOpen(false)}
                    aria-current={active === item.id ? 'location' : undefined}
                    className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-base text-fg transition-colors hover:bg-fg/[0.06]"
                  >
                    {item.label}
                    <Icon name="arrow-right" size={16} className="text-subtle" />
                  </a>
                </li>
              ))}
            </ul>
          </m.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
