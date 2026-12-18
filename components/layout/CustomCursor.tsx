'use client';

import { useEffect, useRef, useState } from 'react';
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks/useMediaQuery';

/**
 * Magnetic, blend-mode cursor.
 *
 * - Only enabled for fine pointers (mouse/trackpad) and when motion is allowed.
 * - Position is written straight to two nodes inside one rAF loop; React state
 *   is only touched when the hover target changes.
 * - The ring lags behind the dot with a lerp, inverts whatever is underneath it
 *   via mix-blend-mode: difference, and reads `data-cursor-label` from any
 *   hovered element to show a contextual label ("View", "Send", …).
 */
export function CustomCursor() {
  const reduced = usePrefersReducedMotion();
  // Both hooks return their server snapshot (false) until hydrated, so the
  // cursor only mounts on fine-pointer, motion-friendly clients.
  const finePointer = useMediaQuery('(pointer: fine)');
  const enabled = finePointer && !reduced;

  const [hovering, setHovering] = useState(false);
  const [label, setLabel] = useState<string | null>(null);

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const scaleTarget = useRef(1);

  useEffect(() => {
    scaleTarget.current = label ? 2.9 : hovering ? 1.9 : 1;
  }, [hovering, label]);

  useEffect(() => {
    if (!enabled || reduced) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const root = document.documentElement;
    root.dataset.cursor = 'custom';

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let dotX = targetX;
    let dotY = targetY;
    let ringX = targetX;
    let ringY = targetY;
    let ringScale = 1;
    let pressed = false;
    let muted = true;
    let frame = 0;

    const render = () => {
      dotX += (targetX - dotX) * 0.55;
      dotY += (targetY - dotY) * 0.55;
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;
      ringScale += (scaleTarget.current * (pressed ? 0.86 : 1) - ringScale) * 0.18;

      dot.style.transform = `translate3d(${dotX.toFixed(2)}px, ${dotY.toFixed(2)}px, 0) translate(-50%, -50%)`;
      dot.style.opacity = muted ? '0' : '1';
      ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(
        2,
      )}px, 0) translate(-50%, -50%) scale(${ringScale.toFixed(3)})`;

      frame = window.requestAnimationFrame(render);
    };
    frame = window.requestAnimationFrame(render);

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (muted) {
        // First movement: snap instead of flying in from the centre.
        dotX = ringX = targetX;
        dotY = ringY = targetY;
        muted = false;
      }
    };

    const onOver = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const labelled = target.closest<HTMLElement>('[data-cursor-label]');
      const interactive = target.closest('a, button, [role="button"], input, textarea, select, [data-cursor="hover"]');

      setLabel(labelled?.dataset.cursorLabel ?? null);
      setHovering(Boolean(interactive || labelled));
    };

    const onLeave = () => {
      muted = true;
    };

    const onDown = () => {
      pressed = true;
    };
    const onUp = () => {
      pressed = false;
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('pointerup', onUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      delete root.dataset.cursor;
    };
  }, [enabled, reduced]);

  if (!enabled || reduced) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[150]">
      {/* Dot: always inverted, always fast. */}
      <div
        ref={dotRef}
        className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-white opacity-0 mix-blend-difference transition-opacity duration-200"
      />
      {/* Ring: lags, scales on interactive targets, carries the label. */}
      <div
        ref={ringRef}
        className="absolute left-0 top-0 grid h-10 w-10 place-items-center rounded-full border border-white opacity-100 mix-blend-difference transition-[background-color,border-color,opacity] duration-300"
        style={{
          backgroundColor: label ? 'var(--accent)' : 'transparent',
          borderColor: label ? 'transparent' : 'rgba(255,255,255,0.9)',
          mixBlendMode: label ? 'normal' : 'difference',
        }}
      >
        <span
          className="label select-none whitespace-nowrap text-[0.5rem] font-medium tracking-[0.16em] text-[var(--accent-ink)] transition-opacity duration-200"
          style={{ opacity: label ? 1 : 0 }}
        >
          {label}
        </span>
      </div>
    </div>
  );
}
