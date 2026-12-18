'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { isScrollLocked, onScrollLockChange } from '@/lib/scroll-lock';

type ScrollContextValue = {
  scrollTo: (target: string | number) => void;
  smooth: boolean;
};

const ScrollContext = createContext<ScrollContextValue | null>(null);

const HEADER_OFFSET = -84;

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so there is exactly one rAF
 * loop on the page and ScrollTrigger stays in sync with the smoothed position.
 * Disabled entirely under prefers-reduced-motion (native scrolling takes over).
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      syncTouch: false,
      autoRaf: false,
    });
    lenisRef.current = lenis;

    const onScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const offLock = onScrollLockChange((locked) => {
      if (locked) lenis.stop();
      else lenis.start();
    });
    if (isScrollLocked()) lenis.stop();

    // Web fonts change layout; recalculate pin positions once they settle.
    let cancelled = false;
    void document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      offLock();
      gsap.ticker.remove(tick);
      lenis.off('scroll', onScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  const scrollTo = useCallback(
    (target: string | number) => {
      const lenis = lenisRef.current;

      if (typeof target === 'number') {
        if (lenis) lenis.scrollTo(target, { duration: 1.1 });
        else window.scrollTo({ top: target, behavior: reduced ? 'auto' : 'smooth' });
        return;
      }

      const element = document.querySelector(target);
      if (!(element instanceof HTMLElement)) return;

      if (lenis) {
        lenis.scrollTo(element, { offset: HEADER_OFFSET, duration: 1.15 });
      } else {
        element.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      }
    },
    [reduced],
  );

  const value = useMemo(() => ({ scrollTo, smooth: !reduced }), [scrollTo, reduced]);

  return <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>;
}

export function useSmoothScroll(): ScrollContextValue {
  const context = useContext(ScrollContext);
  if (!context) throw new Error('useSmoothScroll must be used inside <SmoothScroll>');
  return context;
}
