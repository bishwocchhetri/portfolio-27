import type { NextConfig } from 'next';

/**
 * Static security headers.
 *
 * The Content-Security-Policy lives in `proxy.ts` because it needs a
 * per-request nonce. Everything here is static and can be served from the edge
 * cache without touching the application.
 */
const securityHeaders = [
  // Force HTTPS for two years, including subdomains. Only meaningful over TLS,
  // which is why it is disabled in local development below.
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Redundant with `frame-ancestors 'none'` in the CSP, kept for old browsers.
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value:
      'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
  },
  // Isolate the browsing context and stop other origins embedding our assets.
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
];

const isProd = process.env.NODE_ENV === 'production';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Never advertise the framework version.
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [320, 420, 640, 828, 1080, 1200, 1600, 1920, 2560, 3840],
    imageSizes: [96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  experimental: {
    optimizePackageImports: ['framer-motion', 'gsap', '@react-three/drei'],
  },
  async headers() {
    const base = isProd
      ? securityHeaders
      : securityHeaders.filter((h) => h.key !== 'Strict-Transport-Security');
    // The resume PDF is embedded in an <iframe> on /resume, so it must not
    // carry X-Frame-Options: DENY (the pages themselves keep it).
    const pdfHeaders = base.filter((h) => h.key !== 'X-Frame-Options');
    return [
      { source: '/resume.pdf', headers: pdfHeaders },
      { source: '/:path((?!resume\\.pdf$).*)', headers: base },
    ];
  },
};

export default nextConfig;
