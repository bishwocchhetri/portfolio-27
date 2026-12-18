'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useAnimate, useReducedMotion } from 'framer-motion';

/**
 * Plays once per client-side navigation, never on the first document load —
 * so the hero (the LCP element) is painted immediately and the intro preloader
 * is the only entrance the visitor sees on arrival.
 */
let hasLoadedOnce = false;

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export default function Template({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const handled = useRef(false);

  useIsomorphicLayoutEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const isFirstLoad = !hasLoadedOnce;
    hasLoadedOnce = true;

    if (isFirstLoad || reduced) return;

    void animate(
      scope.current,
      { opacity: [0, 1], y: [14, 0] },
      { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
    );
  }, [animate, reduced, scope]);

  return <div ref={scope}>{children}</div>;
}
