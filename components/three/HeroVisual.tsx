'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useReducedMotion } from 'framer-motion';
import { SceneFallback } from '@/components/three/SceneFallback';

/**
 * three.js + R3F are split into their own chunk and fetched only after load.
 * `ssr: false` keeps WebGL and window access off the server entirely.
 */
const HeroScene = dynamic(() => import('@/components/three/HeroScene'), {
  ssr: false,
  loading: () => null,
});

type IdleWindow = Window & {
  requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
  cancelIdleCallback?: (handle: number) => void;
};

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    return context !== null;
  } catch {
    return false;
  }
}

/**
 * Decides whether the live 3D scene should mount:
 *  - never for reduced-motion visitors,
 *  - never on narrow (phone) viewports or devices without WebGL,
 *  - otherwise after the page is idle, so it cannot compete with the LCP paint.
 * SceneFallback is always underneath, so there is never an empty black hole.
 */
export function HeroVisual() {
  const reduced = useReducedMotion();
  const [mountScene, setMountScene] = useState(false);

  useEffect(() => {
    if (reduced) return;
    if (window.matchMedia('(max-width: 767px)').matches) return;
    if (!hasWebGL()) return;

    const idleWindow = window as IdleWindow;
    let idleHandle: number | undefined;

    const schedule = () => {
      if (typeof idleWindow.requestIdleCallback === 'function') {
        idleHandle = idleWindow.requestIdleCallback(() => setMountScene(true), { timeout: 1800 });
      } else {
        setMountScene(true);
      }
    };

    const bootTimer = window.setTimeout(schedule, 220);

    return () => {
      window.clearTimeout(bootTimer);
      if (idleHandle !== undefined && typeof idleWindow.cancelIdleCallback === 'function') {
        idleWindow.cancelIdleCallback(idleHandle);
      }
    };
  }, [reduced]);

  return (
    <div className="absolute inset-0" aria-hidden="true">
      <SceneFallback />
      {mountScene ? (
        <div className="scene-enter absolute inset-0">
          <HeroScene />
        </div>
      ) : null}
    </div>
  );
}
