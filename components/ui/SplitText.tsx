'use client';

import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';

type SplitTextProps = {
  text: string;
  className?: string;
  /** Delay before the first word, in seconds. */
  delay?: number;
  /** Delay between words, in seconds. */
  stagger?: number;
  once?: boolean;
  amount?: number;
};

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Word-by-word mask reveal. Each word rises out of an overflow-hidden sleeve.
 * Screen readers get the text in order — words are never split into letters.
 */
export function SplitText({
  text,
  className,
  delay = 0,
  stagger = 0.03,
  once = true,
  amount = 0.35,
}: SplitTextProps) {
  // Hydration-safe: the server snapshot is `false`, so the first client render
  // matches the server markup and the static variant swaps in right after.
  const reduced = usePrefersReducedMotion();
  const words = text.split(' ');

  if (reduced) {
    return <span className={cn('block', className)}>{text}</span>;
  }

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };

  const word: Variants = {
    hidden: { y: '115%' },
    show: { y: '0%', transition: { duration: 0.85, ease: EASE } },
  };

  return (
    <motion.span
      className={cn('block', className)}
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount }}
    >
      {words.map((value, index) => (
        <span key={`${value}-${index}`}>
          <span className="inline-block overflow-hidden pb-[0.14em] align-bottom -mb-[0.14em]">
            <motion.span variants={word} className="inline-block will-change-transform">
              {value}
            </motion.span>
          </span>
          {index < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </motion.span>
  );
}
