import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Content-Security-Policy with a per-request nonce (Next.js "proxy", the
 * successor to middleware.ts in Next 16).
 *
 * - The nonce is put on the request headers so the root layout can read it and
 *   Next.js can attach it to its own framework scripts.
 * - `'strict-dynamic'` lets nonce-trusted scripts load the rest of the app's
 *   chunks; host allowlists remain only as a fallback for older browsers.
 * - Turnstile needs its script and iframe from challenges.cloudflare.com.
 * - `style-src` keeps `'unsafe-inline'` because React renders `style` attributes
 *   for motion values; everything else is locked to 'self'.
 * - `upgrade-insecure-requests` and the development relaxations are applied
 *   per environment.
 */
const isDev = process.env.NODE_ENV === 'development';

const TURNSTILE_ORIGIN = 'https://challenges.cloudflare.com';

export default function proxy(request: NextRequest): NextResponse {
  const nonce = btoa(crypto.randomUUID());

  const csp = [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''} ${TURNSTILE_ORIGIN}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: blob:`,
    `font-src 'self'`,
    `connect-src 'self' ${TURNSTILE_ORIGIN}${isDev ? ' ws: wss:' : ''}`,
    `frame-src 'self' ${TURNSTILE_ORIGIN}`,
    `media-src 'self'`,
    `worker-src 'self' blob:`,
    `manifest-src 'self'`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    `frame-ancestors 'none'`,
    ...(isDev ? [] : [`upgrade-insecure-requests`]),
  ].join('; ');

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

export const config = {
  matcher: [
    {
      // Pages and route handlers — skip API, Next internals, prefetch requests
      // and static files (images, fonts, icons, robots.txt, sitemap.xml, …).
      source:
        '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|txt|xml|pdf|woff2?)$).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
