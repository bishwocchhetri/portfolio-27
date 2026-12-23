import type { Metadata } from 'next';
import Link from 'next/link';
import { content } from '@/data/content';
import { Reveal } from '@/components/ui/Reveal';
import { ArrowRightIcon } from '@/components/ui/icons';

// Same pill styles as components/ui/Button.tsx, inlined because this is a
// server component and Button is a client module.
const pillBase =
  'group relative inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-3.5 font-mono text-2xs font-medium uppercase tracking-[0.18em] transition-[background-color,border-color,color,opacity] duration-300';
const pillPrimary = `${pillBase} bg-accent text-accent-ink hover:bg-accent-bright`;
const pillGhost = `${pillBase} border border-line-strong text-fg hover:border-accent hover:text-accent`;

export const metadata: Metadata = {
  title: `Résumé — ${content.name}`,
  description: `The one-page resume of ${content.name} — ${content.role}, based in ${content.location}. View it in the browser or download the PDF.`,
  alternates: { canonical: '/resume' },
  openGraph: {
    type: 'profile',
    url: '/resume',
    siteName: content.name,
    title: `Résumé — ${content.name}`,
    description: `View or download the resume of ${content.name} (${content.role}).`,
    locale: 'en_US',
  },
};

export default function ResumePage() {
  return (
    <article className="relative">
      {/* ---------------------------------------------------------------- Hero */}
      <header className="relative isolate overflow-hidden border-b border-line pb-16 pt-28 md:pb-24 md:pt-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-[15%] -top-[20%] aspect-square w-[min(80vw,52rem)] rounded-full opacity-70 blur-[10px]"
          style={{
            background: 'radial-gradient(circle at 50% 50%, #C8FF3D33, transparent 66%)',
          }}
        />

        <div className="container-page relative">
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 rounded-full font-mono text-2xs uppercase tracking-[0.16em] text-muted transition-colors hover:text-fg"
          >
            <ArrowRightIcon className="h-3.5 w-3.5 rotate-180 text-accent transition-transform duration-300 group-hover:-translate-x-0.5" />
            Back home
          </Link>

          <div className="mt-10 lg:mt-14">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-2xs uppercase tracking-[0.18em] text-muted">
              <span className="text-accent">CV</span>
              <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
              <span>One page</span>
              <span aria-hidden="true" className="text-line-strong">
                /
              </span>
              <span>ATS-friendly</span>
            </p>

            <h1 className="display mt-6 text-[clamp(3.75rem,13vw,9.5rem)] leading-[0.86] tracking-[-0.04em] text-fg">
              Résumé
            </h1>

            <p className="mt-7 max-w-xl text-base leading-relaxed text-fg/85 md:text-lg">
              The short version of everything on this site: projects, skills and education on one
              page. Read it below, or take the PDF with you.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href="/resume.pdf" download className={pillPrimary}>
                <span>Download PDF</span>
              </a>
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className={pillGhost}
              >
                <span>Open in new tab</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------------- Viewer */}
      <section aria-label="Resume preview" className="container-page py-16 md:py-24">
        <Reveal>
          <div className="overflow-hidden rounded-xl border border-line bg-surface">
            <iframe
              src="/resume.pdf"
              title={`Résumé of ${content.name} (PDF)`}
              className="h-[80vh] min-h-[540px] w-full"
            />
          </div>
          <p className="mt-4 text-sm text-muted">
            Some mobile browsers can&apos;t display PDFs inline — use the download button above.
          </p>
        </Reveal>
      </section>
    </article>
  );
}
