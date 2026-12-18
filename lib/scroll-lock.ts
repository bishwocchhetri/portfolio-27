/**
 * Scroll locking shared between Lenis (which owns the scroll) and overlays
 * (preloader, mobile menu) that mount in a different React subtree.
 *
 * A module-level flag covers the race where an overlay asks to lock before
 * Lenis has been created.
 */

type Listener = (locked: boolean) => void;

let locked = false;
const listeners = new Set<Listener>();

export function isScrollLocked(): boolean {
  return locked;
}

export function setScrollLocked(next: boolean): void {
  if (locked === next) return;
  locked = next;
  listeners.forEach((listener) => listener(next));
}

export function onScrollLockChange(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
