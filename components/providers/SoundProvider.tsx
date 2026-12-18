'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { SoundEngine } from '@/lib/audio';
import type { SoundName } from '@/lib/audio';

type SoundContextValue = {
  enabled: boolean;
  supported: boolean;
  toggle: () => void;
  play: (name: SoundName) => void;
};

const SoundContext = createContext<SoundContextValue | null>(null);

/**
 * Sound is off by default and only ever starts from a real click, which is both
 * the polite behaviour and a browser requirement for AudioContext.
 */
export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [supported, setSupported] = useState(false);
  const engineRef = useRef<SoundEngine | null>(null);

  useEffect(() => {
    engineRef.current = new SoundEngine();
    setSupported(engineRef.current.isSupported);
    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  const play = useCallback((name: SoundName) => {
    if (!enabled) return;
    engineRef.current?.play(name);
  }, [enabled]);

  const toggle = useCallback(() => {
    setEnabled((current) => {
      const next = !current;
      if (next) {
        void engineRef.current?.resume().then(() => engineRef.current?.play('open'));
      } else {
        engineRef.current?.play('close');
      }
      return next;
    });
  }, []);

  // One delegated listener instead of wiring a sound into every component.
  useEffect(() => {
    if (!enabled) return;

    const onPointerOver = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const interactive = target.closest('a, button, [role="button"], [data-sound]');
      if (!interactive) return;
      const related = event.relatedTarget;
      if (related instanceof Node && interactive.contains(related)) return;
      engineRef.current?.play('hover');
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest('a, button, [role="button"], [data-sound]')) {
        engineRef.current?.play('click');
      }
    };

    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('click', onClick, { passive: true });

    return () => {
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('click', onClick);
    };
  }, [enabled]);

  const value = useMemo(
    () => ({ enabled, supported, toggle, play }),
    [enabled, supported, toggle, play],
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound(): SoundContextValue {
  const context = useContext(SoundContext);
  if (!context) throw new Error('useSound must be used inside <SoundProvider>');
  return context;
}
