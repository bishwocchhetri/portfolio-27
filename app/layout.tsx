import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { headers } from 'next/headers';
import localFont from 'next/font/local';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import './globals.css';
import { content } from '@/data/content';
import { AppShell } from '@/components/providers/AppShell';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { JsonLd } from '@/components/seo/JsonLd';
import { siteUrl } from '@/lib/seo';

/**
 * Display face: self-hosted Instrument Serif (latin subset, regular + italic).
 * Local files mean zero third-party requests at runtime and no font fetch at
 * build time; next/font preloads them and generates a metric-matched fallback.
 */
const instrumentSerif = localFont({
  src: [
    { path: './fonts/InstrumentSerif-Regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/InstrumentSerif-Italic.woff2', weight: '400', style: 'italic' },
  ],
  variable: '--font-instrument-serif',
  display: 'swap',
  preload: true,
  fallback: ['Georgia', 'Times New Roman', 'serif'],
  adjustFontFallback: 'Times New Roman',
});

/**
 * Sets the theme class before first paint. This is a static, build-time string
 * (no user input), allowed by the per-request CSP nonce.
 */
const THEME_SCRIPT = `(function(){try{var s=localStorage.getItem('theme');var d=s?s==='dark':!window.matchMedia('(prefers-color-scheme: light)').matches;var r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light'}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: content.seo.title,
    template: `%s — ${content.name}`,
  },
  description: content.seo.description,
  keywords: content.seo.keywords,
  authors: [{ name: content.name, url: siteUrl() }],
  creator: content.name,
  publisher: content.name,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: content.name,
    title: content.seo.title,
    description: content.seo.description,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: content.seo.title,
    description: content.seo.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  colorScheme: 'dark light',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#08090A' },
    { media: '(prefers-color-scheme: light)', color: '#F4F2ED' },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Set by proxy.ts. Used only for our own inline scripts; Next.js reads
  // the request's CSP header and nonces its framework scripts automatically.
  const nonce = (await headers()).get('x-nonce') ?? undefined;

  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} ${instrumentSerif.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <div className="grain" aria-hidden="true" />
        <JsonLd nonce={nonce} />
        <AppShell
          name={content.name}
          monogram={content.monogram}
          header={
            <Header
              name={content.name}
              monogram={content.monogram}
              role={content.role}
              cityCode={content.cityCode}
              nav={content.nav}
              socials={content.socials}
              email={content.email}
              timeZone={content.timeZone}
              resumeUrl={content.resumeUrl}
            />
          }
          footer={
            <Footer
              name={content.name}
              monogram={content.monogram}
              note={content.footer.note}
              builtWith={content.footer.builtWith}
              email={content.email}
              location={content.location}
              timeZone={content.timeZone}
              socials={content.socials}
            />
          }
        >
          <main id="main">{children}</main>
        </AppShell>
      </body>
    </html>
  );
}
