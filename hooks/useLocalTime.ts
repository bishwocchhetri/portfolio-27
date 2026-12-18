'use client';

import { useSyncExternalStore } from 'react';
import { formatDate, formatTime } from '@/lib/utils';

/**
 * Shared ticking clock as an external store.
 *
 * - Server snapshot is null, so SSR markup renders a stable placeholder and
 *   there is never a hydration mismatch.
 * - One interval is shared by every subscriber; it stops when the last clock
 *   unmounts.
 */

const listeners = new Set<() => void>();
let timer: number | null = null;
let snapshot: number | null = null;

function emit(): void {
  listeners.forEach((listener) => listener());
}

function subscribe(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);

  if (timer === null) {
    snapshot = Date.now();
    // Notify once so late subscribers pick up the fresh timestamp.
    queueMicrotask(emit);
    timer = window.setInterval(() => {
      snapshot = Date.now();
      emit();
    }, 1000);
  }

  return () => {
    listeners.delete(onStoreChange);
    if (listeners.size === 0 && timer !== null) {
      window.clearInterval(timer);
      timer = null;
      snapshot = null;
    }
  };
}

function getSnapshot(): number | null {
  return snapshot;
}

function getServerSnapshot(): number | null {
  return null;
}

export function useNow(): number | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Live clock for the header. Starts as a placeholder so the server and the
 * first client render agree, then ticks once per second.
 */
export function useLocalTime(timeZone: string): { time: string | null; date: string | null } {
  const now = useNow();

  if (now === null) return { time: null, date: null };
  const date = new Date(now);
  return { time: formatTime(date, timeZone), date: formatDate(date, timeZone) };
}
