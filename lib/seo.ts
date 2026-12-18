/** Builds URL helpers for metadata and structured data. */

const FALLBACK_URL = 'http://localhost:3000';

export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || FALLBACK_URL;
  return raw.replace(/\/+$/, '');
}

export function absoluteUrl(path: string): string {
  const base = siteUrl();
  if (/^https?:\/\//i.test(path)) return path;
  return `${base}${path.startsWith('/') ? '' : '/'}${path}`;
}
