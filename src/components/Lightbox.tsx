import { AnimatePresence, m } from 'motion/react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { LightboxContext, type LightboxApi, type LightboxItem } from './lightbox-context';
import { Icon } from './ui/Icon';

interface OpenState {
  readonly items: readonly LightboxItem[];
  readonly index: number;
}

const FOCUSABLE = 'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

const noopSubscribe = () => () => undefined;

/** False during server rendering and hydration, true once on the client. */
function useIsClient(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function LightboxProvider({ children }: { readonly children: ReactNode }) {
  const [state, setState] = useState<OpenState | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const api = useMemo<LightboxApi>(
    () => ({
      open(items, index) {
        returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setState({ items, index });
      },
    }),
    [],
  );

  const close = useCallback(() => setState(null), []);
  const isClient = useIsClient();

  return (
    <LightboxContext.Provider value={api}>
      {children}
      {isClient
        ? createPortal(
            <AnimatePresence onExitComplete={() => returnFocus.current?.focus({ preventScroll: true })}>
              {state ? (
                <LightboxDialog
                  key="lightbox"
                  state={state}
                  onClose={close}
                  onNavigate={(index) => setState((s) => (s ? { ...s, index } : s))}
                />
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </LightboxContext.Provider>
  );
}

interface DialogProps {
  readonly state: OpenState;
  readonly onClose: () => void;
  readonly onNavigate: (index: number) => void;
}

function LightboxDialog({ state, onClose, onNavigate }: DialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { items, index } = state;
  const item = items[index];
  const count = items.length;

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [index]);

  const go = useCallback(
    (delta: number) => {
      if (count < 2) return;
      onNavigate((index + delta + count) % count);
    },
    [count, index, onNavigate],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(-1);
    } else if (event.key === 'Tab') {
      const nodes = dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!nodes || nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  };

  if (!item) return null;

  return (
    <m.div
      ref={dialogRef}
      role="dialog"
      tabIndex={-1}
      aria-modal="true"
      aria-label={`${item.label}, full screen`}
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-[80] flex flex-col outline-none bg-deep/90 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="flex items-center gap-4 border-b border-fg/[0.07] px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-fg">{item.label}</p>
          <p className="truncate text-xs text-subtle">{item.caption}</p>
        </div>
        {count > 1 ? (
          <p className="font-mono text-xs text-subtle tabular-nums" aria-live="polite">
            {index + 1} / {count}
          </p>
        ) : null}
        {count > 1 ? (
          <div className="flex gap-1.5">
            <button type="button" onClick={() => go(-1)} className="lb-btn" aria-label="Previous screen">
              <Icon name="chevron-left" />
            </button>
            <button type="button" onClick={() => go(1)} className="lb-btn" aria-label="Next screen">
              <Icon name="chevron-right" />
            </button>
          </div>
        ) : null}
        <button ref={closeRef} type="button" onClick={onClose} className="lb-btn" aria-label="Close full screen view">
          <Icon name="close" />
        </button>
      </div>
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overscroll-contain px-3 py-6 sm:px-8"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <m.img
          key={item.src}
          src={item.src}
          alt={item.alt}
          width={item.width}
          height={item.height}
          decoding="async"
          className="mx-auto h-auto w-full rounded-xl border border-fg/[0.08] shadow-[0_40px_120px_-40px_rgb(0_0_0/0.9)]"
          style={{ maxWidth: `min(${item.width}px, 100%)` }}
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </m.div>
  );
}
