'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSound } from '@/components/providers/SoundProvider';

const SEQUENCE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
] as const;

const HOLD_MS = 8000;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

/**
 * Konami code → "signal override".
 *
 * Adds `html.override` (the accent flips to magenta via a CSS token override),
 * shows a short toast, plays a glitch tone if sound is on, and broadcasts a
 * window event that the 3D scene listens for. Esc cancels it early.
 */
export function KonamiEasterEgg() {
  const { play } = useSound();
  const [active, setActive] = useState(false);
  const bufferRef = useRef<string[]>([]);
  const timeoutRef = useRef<number | null>(null);

  const deactivate = useCallback(() => {
    document.documentElement.classList.remove('override');
    setActive(false);
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const activate = useCallback(() => {
    document.documentElement.classList.add('override');
    setActive(true);
    play('glitch');
    window.dispatchEvent(new CustomEvent('sr:override'));
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(deactivate, HOLD_MS);
  }, [deactivate, play]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && document.documentElement.classList.contains('override')) {
        deactivate();
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;

      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const next = [...bufferRef.current, key].slice(-SEQUENCE.length);
      bufferRef.current = next;

      if (next.length === SEQUENCE.length && next.every((k, i) => k === SEQUENCE[i])) {
        bufferRef.current = [];
        activate();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activate, deactivate]);

  useEffect(
    () => () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      document.documentElement.classList.remove('override');
    },
    [],
  );

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="override-toast"
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-6 left-1/2 z-[160] flex -translate-x-1/2 items-center gap-3 rounded-full border border-line-strong bg-raised px-5 py-3 shadow-2xl"
        >
          <span className="inline-block h-2 w-2 rounded-full bg-accent" />
          <span className="label whitespace-nowrap text-fg">
            Signal override accepted <span className="text-muted">— esc to reset</span>
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
