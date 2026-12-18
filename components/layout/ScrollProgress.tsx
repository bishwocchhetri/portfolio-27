'use client';

import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * Hairline scroll progress indicator pinned to the top edge.
 * Purely decorative — the scroll position is already conveyed by the page.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[80] h-0.5 origin-left bg-accent"
    />
  );
}
