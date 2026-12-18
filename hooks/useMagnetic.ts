'use client';

import { useEffect, useRef } from 'react';

type Options = {
  /** 0–1. How far the element travels toward the pointer. */
  strength?: number;
  /** Extra pull applied while the pointer is inside, e.g. 1.1 = 10% overshoot. */
  scaleOnHover?: number;
};

/**
 * Magnetic hover for buttons and links.
 *
 * Writes transforms straight to the node inside a rAF callback — no React
 * re-render per pointer move. Disabled for touch and reduced-motion users,
 * where the element simply behaves normally.
 */
export function useMagnetic<T extends HTMLElement>({
  strength = 0.28,
  scaleOnHover = 1,
}: Options = {}) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let hovering = false;

    const render = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      const scale = hovering ? scaleOnHover : 1;
      node.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(
        2,
      )}px, 0) scale(${scale})`;

      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        frame = window.requestAnimationFrame(render);
      } else {
        frame = 0;
      }
    };

    const kick = () => {
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    const onMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      targetX = (event.clientX - (rect.left + rect.width / 2)) * strength;
      targetY = (event.clientY - (rect.top + rect.height / 2)) * strength;
      hovering = true;
      kick();
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      hovering = false;
      kick();
    };

    node.addEventListener('pointermove', onMove, { passive: true });
    node.addEventListener('pointerleave', onLeave, { passive: true });
    node.addEventListener('blur', onLeave);

    return () => {
      node.removeEventListener('pointermove', onMove);
      node.removeEventListener('pointerleave', onLeave);
      node.removeEventListener('blur', onLeave);
      if (frame) window.cancelAnimationFrame(frame);
      node.style.transform = '';
    };
  }, [strength, scaleOnHover]);

  return ref;
}
