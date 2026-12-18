import Link from 'next/link';
import type { Metadata } from 'next';
import { content } from '@/data/content';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className="relative flex min-h-[80svh] items-center overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-10%] top-1/2 aspect-square h-[70vmin] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_50%_50%,var(--glow),transparent_65%)]"
      />
      <div className="container-page relative py-32">
        <p className="label flex items-center gap-3">
          <span className="text-accent">404</span>
          <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
          Signal lost
        </p>
        <h1 className="display mt-6 max-w-3xl text-4xl leading-[0.95] md:text-6xl lg:text-7xl">
          This page drifted <span className="italic text-accent">off the map.</span>
        </h1>
        <p className="mt-6 max-w-md text-base text-muted">
          The address does not match anything in {content.name}&rsquo;s index. Head back to the
          signal room and try again.
        </p>
        <Link
          href="/"
          className="mt-10 inline-flex items-center gap-2.5 rounded-full bg-accent px-6 py-3.5 font-mono text-2xs font-medium uppercase tracking-[0.18em] text-accent-ink transition-colors hover:bg-accent-bright"
        >
          Back to home
        </Link>
      </div>
    </section>
  );
}
