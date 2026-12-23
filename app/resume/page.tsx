import type { Metadata } from 'next';
import Link from 'next/link';
import { content } from '@/data/content';
import { ArrowRightIcon } from '@/components/ui/icons';

// Same pill styles as components/ui/Button.tsx, inlined because this is a
// server component and Button is a client module.
const pillBase =
  'group relative inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-3.5 font-mono text-2xs font-medium uppercase tracking-[0.18em] transition-[background-color,border-color,color,opacity] duration-300';
const pillPrimary = `${pillBase} bg-accent text-accent-ink hover:bg-accent-bright`;
const pillGhost = `${pillBase} border border-line-strong text-fg hover:border-accent hover:text-accent`;

export const metadata: Metadata = {
  title: `Résumé — ${content.name}`,
  description: `The one-page resume of ${content.name} — ${content.role}, based in ${content.location}. Read it here or download the PDF.`,
  alternates: { canonical: '/resume' },
  openGraph: {
    type: 'profile',
    url: '/resume',
    siteName: content.name,
    title: `Résumé — ${content.name}`,
    description: `Read or download the resume of ${content.name} (${content.role}).`,
    locale: 'en_US',
  },
};

// ---------------------------------------------------------------------------
// Resume content (mirrors public/resume.pdf)
// ---------------------------------------------------------------------------
const resumeName = 'Bishowjit Mahatara Kshetri';
const resumeTagline = 'Python Full-Stack Developer · Backend & Web Engineering';
const contactItems: { label: string; href?: string }[] = [
  { label: 'bishowmc@gmail.com', href: 'mailto:bishowmc@gmail.com' },
  { label: '+91 90346 68799', href: 'tel:+919034668799' },
  { label: 'Ambala, Haryana, India' },
  { label: 'github.com/bishwocchhetri', href: 'https://github.com/bishwocchhetri' },
  {
    label: 'linkedin.com/in/bishwojit-mahatara-kshetri',
    href: 'https://www.linkedin.com/in/bishwojit-mahatara-kshetri-55a265298/',
  },
];

const summary =
  'Computer Science undergraduate with hands-on experience engineering full-stack Python applications. Built and shipped a live e-commerce platform (Django REST Framework, React, PostgreSQL) and a multi-tenant municipal service platform (FastAPI, Redis, Docker), including secure authentication, payment gateway integrations and automated testing. Seeking a software engineering role to apply strong fundamentals in Python, SQL and modern web tooling to shipping reliable, user-facing products.';

const skillGroups: { title: string; items: string }[] = [
  { title: 'Languages', items: 'Python, SQL, JavaScript, HTML, CSS' },
  {
    title: 'Backend',
    items:
      'Django, Django REST Framework, FastAPI, SQLAlchemy, Pydantic, REST API design, JWT authentication',
  },
  { title: 'Frontend', items: 'React, Vite, Vanilla JS (ES modules), PWA' },
  { title: 'Databases', items: 'PostgreSQL, Redis, SQLite, ChromaDB' },
  {
    title: 'DevOps & tools',
    items: 'Docker, nginx, Git, GitHub Actions, Alembic, pytest, Playwright',
  },
  {
    title: 'AI / ML',
    items:
      'PyTorch, Hugging Face Transformers, sentence-transformer embeddings, RAG pipelines, LLM APIs (Groq)',
  },
];

const resumeProjects: { title: string; year: string; meta: string; bullets: string[] }[] = [
  {
    title: 'Jerzy Wears — Football Jersey E-Commerce Platform',
    year: '2026',
    meta: 'React, Django REST Framework, PostgreSQL, eSewa & Khalti · live at jerzy-wears.vercel.app',
    bullets: [
      'Built a full-stack e-commerce platform for a Nepal-based football jersey store with product catalogue, variants, filtering and a Django admin for managing products, orders and customers.',
      'Implemented JWT authentication, a server-side cart with guest-to-user merge, checkout order quoting, order history and PDF invoice generation using Django 5.2, DRF and PostgreSQL.',
      'Integrated Cash on Delivery plus eSewa and Khalti online payments with server-side verification of redirect callbacks, and documented the API with OpenAPI / Swagger (drf-spectacular).',
    ],
  },
  {
    title: 'Sewa Tracker — Municipal Service Delivery Platform',
    year: '2026',
    meta: 'FastAPI, PostgreSQL, Redis, Vanilla JS PWA, Docker / nginx',
    bullets: [
      'Developed a multi-municipality platform where citizens apply for municipal services, upload documents, pay fees and download verifiable certificates, while ward staff and administrators manage the workflow from role-scoped workspaces.',
      'Engineered a secure FastAPI backend (SQLAlchemy 2.0, Alembic, Pydantic v2) with JWT and rotating refresh cookies, argon2id hashing, TOTP 2FA, CSRF protection, rate limiting, ClamAV upload scanning and an append-only audit log enforced by database triggers.',
      'Built a Nepali-first PWA frontend with Bikram Sambat dates and Devanagari numerals; deployed with Docker and nginx, adding Redis-backed ARQ workers, Prometheus metrics and pytest / Playwright suites in CI.',
    ],
  },
];

const education: { title: string; org: string; period: string }[] = [
  {
    title: 'B.Tech in Computer Science and Engineering',
    org: 'Maharishi Markandeshwar (Deemed to be University), M.M. Engineering College, Mullana, Ambala, Haryana',
    period: 'Jul 2023 – Present',
  },
  {
    title: 'Senior Secondary (Class 12) · GPA 2.92',
    org: 'Shree Nepal Aadarsh Secondary School, Shivraj-1, Kapilvastu, Nepal',
    period: '2021 – 2023',
  },
  {
    title: 'SEE (Class 10) · GPA 3.8',
    org: 'Shree Nepal Aadarsh Secondary School, Shivraj-1, Kapilvastu, Nepal',
    period: '',
  },
];

const awards = [
  '<b>Claude Academy (Anthropic)</b> — Claude 101; Introduction to Model Context Protocol; Model Context Protocol: Advanced Topics (Dec 2026)',
  '<b>Oracle Cloud Infrastructure (OCI)</b> — Cloud Foundations certification (2025)',
  '<b>Smart India Hackathon</b> — National-level hackathon participant (2023)',
];

function ResumeHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <h2 className="font-mono text-2xs uppercase tracking-[0.2em] text-accent">{children}</h2>
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
    </div>
  );
}

export default function ResumePage() {
  return (
    <article className="relative">
      {/* ---------------------------------------------------------------- Hero */}
      <header className="relative isolate overflow-hidden border-b border-line pb-16 pt-28 md:pb-20 md:pt-36">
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
              <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className={pillGhost}>
                <span>Open PDF</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* --------------------------------------------------------- Resume sheet */}
      <section aria-label="Resume" className="container-page py-16 md:py-24">
        <div className="mx-auto max-w-4xl rounded-xl border border-line bg-surface p-6 sm:p-10 md:p-14">
          {/* Identity */}
          <div className="border-b border-line pb-8">
            <h2 className="display text-3xl leading-tight tracking-[-0.02em] text-fg sm:text-4xl">
              {resumeName}
            </h2>
            <p className="mt-2 font-mono text-2xs uppercase tracking-[0.16em] text-accent">
              {resumeTagline}
            </p>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted">
              {contactItems.map((item) => (
                <li key={item.label}>
                  {item.href ? (
                    <a
                      href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="transition-colors hover:text-accent"
                    >
                      {item.label}
                    </a>
                  ) : (
                    item.label
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Summary */}
          <div className="border-b border-line py-8">
            <ResumeHeading>Summary</ResumeHeading>
            <p className="max-w-2xl text-sm leading-relaxed text-fg/85 md:text-base">{summary}</p>
          </div>

          {/* Skills */}
          <div className="border-b border-line py-8">
            <ResumeHeading>Skills</ResumeHeading>
            <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-[10rem_1fr]">
              {skillGroups.map((group) => (
                <div key={group.title} className="contents">
                  <dt className="text-sm font-medium text-fg">{group.title}</dt>
                  <dd className="text-sm text-muted">{group.items}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Projects */}
          <div className="border-b border-line py-8">
            <ResumeHeading>Projects</ResumeHeading>
            <div className="flex flex-col gap-8">
              {resumeProjects.map((project) => (
                <div key={project.title}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-fg md:text-base">{project.title}</h3>
                    <span className="font-mono text-2xs tracking-[0.14em] text-muted">
                      {project.year}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-2xs uppercase tracking-[0.1em] text-muted">
                    {project.meta}
                  </p>
                  <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-fg/80">
                    {project.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Education */}
          <div className="border-b border-line py-8">
            <ResumeHeading>Education</ResumeHeading>
            <div className="flex flex-col gap-5">
              {education.map((entry) => (
                <div key={entry.title}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-fg md:text-base">{entry.title}</h3>
                    {entry.period ? (
                      <span className="font-mono text-2xs tracking-[0.14em] text-muted">
                        {entry.period}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm text-muted">{entry.org}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications & awards */}
          <div className="pt-8">
            <ResumeHeading>Certifications &amp; awards</ResumeHeading>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-fg/80">
              {awards.map((award) => (
                <li key={award} dangerouslySetInnerHTML={{ __html: award }} />
              ))}
            </ul>
          </div>
        </div>

        <p className="mx-auto mt-4 max-w-4xl text-sm text-muted">
          Prefer the file?{' '}
          <a href="/resume.pdf" download className="text-fg underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent">
            Download the PDF
          </a>{' '}
          — same content, ATS-friendly format.
        </p>
      </section>
    </article>
  );
}
