/**
 * Theme state lives on the DOM (<html class="dark"> + inline script) and in
 * localStorage. The provider subscribes to it with useSyncExternalStore, so
 * there is no setState-in-effect and no hydration mismatch: the server
 * snapshot is "dark" (matching the class in the SSR markup) and React
 * re-checks the real DOM class right after hydrating.
 */

export type Theme = 'dark' | 'light';

const listeners = new Set<() => void>();

export function getThemeSnapshot(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function getThemeServerSnapshot(): Theme {
  return 'dark';
}

function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  listeners.forEach((listener) => listener());
}

export function subscribeTheme(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);

  // Follow the OS preference only while the visitor has not made a choice.
  const mql = window.matchMedia('(prefers-color-scheme: light)');
  const onSystemChange = (event: MediaQueryListEvent) => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem('theme');
    } catch {
      stored = null;
    }
    if (!stored) applyTheme(event.matches ? 'light' : 'dark');
  };
  mql.addEventListener('change', onSystemChange);

  return () => {
    listeners.delete(onStoreChange);
    mql.removeEventListener('change', onSystemChange);
  };
}

export function setTheme(theme: Theme): void {
  try {
    window.localStorage.setItem('theme', theme);
  } catch {
    // Storage can be unavailable in private modes; the DOM class still applies.
  }
  applyTheme(theme);
}
