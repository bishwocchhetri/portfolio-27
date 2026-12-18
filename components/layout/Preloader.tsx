'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { setScrollLocked } from '@/lib/scroll-lock';

type PreloaderContextValue = {
  /** True once the intro has lifted (or was skipped) — hero content animates in then. */
  ready: boolean;
};

const PreloaderContext = createContext<PreloaderContextValue>({ ready: false });

export function usePreloader(): PreloaderContextValue {
  return useContext(PreloaderContext);
}

const COUNT_MS = 800;
const MAX_FONT_WAIT_MS = 300;

/* --- "should the intro be skipped?" as an external store ------------------ */

function subscribeSkip(): () => void {
  // The answer never changes during a page's lifetime.
  return () => {};
}

function getSkipSnapshot(): boolean {
  // The intro is a landing-page moment only — case-study pages open straight
  // into their content (and keep the LCP image unobstructed).
  if (window.location.pathname !== '/') return true;
  try {
    if (window.sessionStorage.getItem('sr:intro') === '1') return true;
  } catch {
    // Ignore storage failures.
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Server + hydration render the overlay as skipped; React re-checks on mount. */
function getSkipServerSnapshot(): boolean {
  return true;
}

/**
 * Preloader + "intro finished" signal.
 *
 * - Skipped for reduced-motion visitors and on repeat views in the same session.
 * - Counter and progress bar are written straight to DOM nodes inside a rAF
 *   loop, so counting never triggers a React render.
 * - The curtain lifts with a single translate the compositor can handle alone.
 */
export function PreloaderProvider({
  name,
  monogram,
  children,
}: {
  name: string;
  monogram: string;
  children: ReactNode;
}) {
  const skipped = useSyncExternalStore(subscribeSkip, getSkipSnapshot, getSkipServerSnapshot);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);

  const numberRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  const ready = skipped || exiting || done;

  useEffect(() => {
    if (skipped) return;

    setScrollLocked(true);

    let raf = 0;
    let startedAt: number | null = null;
    let cancelled = false;

    const finish = () => {
      if (cancelled) return;
      try {
        window.sessionStorage.setItem('sr:intro', '1');
      } catch {
        // Ignore — the intro simply plays again next time.
      }
      setExiting(true);
    };

    const tick = (now: number) => {
      if (startedAt === null) startedAt = now;
      const t = Math.min(1, (now - startedAt) / COUNT_MS);
      const eased = 1 - Math.pow(1 - t, 2.2);

      if (numberRef.current) {
        numberRef.current.textContent = String(Math.round(eased * 100)).padStart(3, '0');
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${eased})`;
      }

      if (t < 1) {
        raf = window.requestAnimationFrame(tick);
        return;
      }

      // Wait for the display font only briefly — never let the intro drag.
      const fonts = document.fonts?.ready ?? Promise.resolve();
      const cap = new Promise<void>((resolve) => {
        timerRef.current = window.setTimeout(resolve, MAX_FONT_WAIT_MS);
      });
      void Promise.race([fonts.then(() => undefined), cap]).then(finish);
    };

    raf = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      setScrollLocked(false);
    };
  }, [skipped]);

  const onExitComplete = useCallback(() => {
    setDone(true);
    setScrollLocked(false);
  }, []);

  const showOverlay = !skipped && !exiting && !done;

  return (
    <PreloaderContext.Provider value={{ ready }}>
      {children}
      <AnimatePresence onExitComplete={onExitComplete}>
        {showOverlay ? (
          <motion.div
            key="preloader"
            aria-hidden="true"
            className="fixed inset-0 z-[200] flex select-none flex-col justify-between overflow-hidden bg-bg px-gutter py-8 text-fg"
            exit={{ y: '-100%', transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } }}
          >
            <div className="flex items-start justify-between">
              <span className="label text-fg">
                {monogram} <span className="text-muted">/ Signal Room</span>
              </span>
              <span className="label flex items-center gap-2">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent animate-pulse-soft" />
                Initializing
              </span>
            </div>

            <div className="flex items-end justify-between gap-8">
              <span className="display tabular text-[clamp(7rem,25vw,22rem)] leading-[0.78] tracking-[-0.05em]">
                <span ref={numberRef}>000</span>
              </span>
              <div className="hidden flex-col items-end gap-1 pb-2 text-right sm:flex">
                <span className="label">Loading portfolio</span>
                <span className="display text-3xl italic leading-none">{name}</span>
              </div>
            </div>

            <div className="relative h-px w-full bg-line">
              <div
                ref={barRef}
                className="absolute inset-0 origin-left bg-accent"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </PreloaderContext.Provider>
  );
}
