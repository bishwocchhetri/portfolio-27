import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { content } from '@/data/content';
import { Reveal } from '@/components/ui/Reveal';
import { Poster } from '@/components/ui/Poster';
import { Tag } from '@/components/ui/Tag';
import { TiltCard } from '@/components/ui/TiltCard';
import { MagneticLink } from '@/components/ui/Button';
import { ArrowRightIcon, ArrowUpRightIcon } from '@/components/ui/icons';
import { SplitText } from '@/components/ui/SplitText';

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return content.projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = content.projects.find((item) => item.slug === slug);
  if (!project) return {};

  const description = `${project.tagline}. ${project.summary}`;
  const path = `/work/${project.slug}`;

  return {
    title: `${project.title} — ${project.tagline}`,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      url: path,
      siteName: content.name,
      title: `${project.title} — ${project.tagline}`,
      description,
      locale: 'en_US',
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: `${content.name} — ${content.role}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} — ${project.tagline}`,
      description,
    },
  };
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const index = content.projects.findIndex((item) => item.slug === slug);
  const project = content.projects[index];
  if (!project) notFound();

  const next = content.projects[(index + 1) % content.projects.length] ?? project;
  const total = String(content.projects.length).padStart(2, '0');

  const meta: Array<{ label: string; value: string }> = [
    { label: 'Year', value: project.year },
    { label: 'Role', value: project.role },
    { label: 'Duration', value: project.duration },
    { label: 'Status', value: project.status },
  ];

  return (
    <article className="relative">
      {/* ---------------------------------------------------------------- Hero */}
      <header className="relative isolate overflow-hidden border-b border-line pb-16 pt-28 md:pb-24 md:pt-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-[15%] -top-[20%] aspect-square w-[min(80vw,52rem)] rounded-full opacity-70 blur-[10px]"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${project.accent}33, transparent 66%)`,
          }}
        />

        <div className="container-page relative">
          <Link
            href="/#work"
            className="group inline-flex items-center gap-2.5 rounded-full font-mono text-2xs uppercase tracking-[0.16em] text-muted transition-colors hover:text-fg"
          >
            <ArrowRightIcon className="h-3.5 w-3.5 rotate-180 text-accent transition-transform duration-300 group-hover:-translate-x-0.5" />
            All work
          </Link>

          <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="lg:col-span-7">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-2xs uppercase tracking-[0.18em] text-muted">
                <span className="text-accent">{project.index}</span>
                <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
                <span>{project.year}</span>
                <span aria-hidden="true" className="text-line-strong">
                  /
                </span>
                <span>{project.status}</span>
              </p>

              <h1 className="display mt-6 text-[clamp(3.75rem,13vw,9.5rem)] leading-[0.86] tracking-[-0.04em] text-fg">
                {project.title}
              </h1>

              <p className="display mt-5 max-w-xl text-2xl italic leading-[1.12] text-accent md:text-4xl">
                <SplitText text={project.tagline} stagger={0.025} />
              </p>

              <p className="mt-7 max-w-xl text-base leading-relaxed text-fg/85 md:text-lg">
                {project.summary}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                {project.liveUrl ? (
                  <MagneticLink href={project.liveUrl} external cursorLabel="Open">
                    Visit live site
                  </MagneticLink>
                ) : null}
                {project.repoUrl ? (
                  <MagneticLink href={project.repoUrl} variant="ghost" external cursorLabel="Code">
                    View repository
                  </MagneticLink>
                ) : null}
              </div>
            </div>

            <div className="lg:col-span-5">
              <TiltCard max={5} className="mx-auto w-full max-w-md lg:max-w-none">
                <div
                  className="relative overflow-hidden rounded-xl border border-line bg-surface"
                  style={{ boxShadow: `0 40px 120px -50px ${project.accent}66` }}
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden">
                    <Poster
                      src={project.poster}
                      slug={project.slug}
                      alt={`${project.title} — ${project.tagline}. Generative key art in ${project.accent}.`}
                      sizes="(min-width: 1024px) 38vw, 92vw"
                      priority
                      className="object-cover"
                    />
                    <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-white/90 backdrop-blur-md">
                      {project.index} / {total}
                    </span>
                  </div>
                </div>
              </TiltCard>
            </div>
          </div>

          {/* Meta strip */}
          <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-line pt-8 md:grid-cols-4 lg:mt-20">
            {meta.map((item) => (
              <div key={item.label}>
                <dt className="label">{item.label}</dt>
                <dd className="mt-2 text-sm text-fg md:text-base">{item.value}</dd>
              </div>
            ))}
          </dl>

          <ul
            className="mt-8 flex flex-wrap gap-1.5"
            aria-label={`${project.title} technologies`}
          >
            {project.stack.map((item) => (
              <li key={item}>
                <Tag>{item}</Tag>
              </li>
            ))}
          </ul>
        </div>
      </header>

      {/* ------------------------------------------------------------- Metrics */}
      <section aria-label="Outcomes" className="border-b border-line bg-surface">
        <div className="container-page py-14 md:py-20">
          <dl className="grid gap-10 sm:grid-cols-3 sm:gap-6">
            {project.metrics.map((metric, metricIndex) => (
              <Reveal
                key={metric.label}
                delay={metricIndex * 0.08}
                className="border-l border-line pl-5 sm:pl-6"
              >
                <dt className="label">{metric.label}</dt>
                <dd className="display tabular mt-2 text-5xl leading-none tracking-[-0.03em] text-fg md:text-6xl">
                  {metric.value}
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* ------------------------------------------------------------ Narrative */}
      <section className="relative">
        <div className="container-page py-20 md:py-32">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <p className="label flex items-center gap-3">
                  <span className="text-accent">Case study</span>
                  <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
                </p>
                <p className="display mt-5 text-3xl leading-[1.02] tracking-[-0.02em] text-fg md:text-4xl">
                  How {project.title} came <span className="italic text-accent">together.</span>
                </p>
                <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
                  Problem, approach and what came out of it — in that order.
                </p>
              </div>
            </div>

            <div className="lg:col-span-8">
              {project.sections.map((section, sectionIndex) => (
                <Reveal
                  key={section.heading}
                  amount={0.2}
                  className={
                    sectionIndex === 0
                      ? 'pb-12'
                      : 'border-t border-line py-12 last:pb-0'
                  }
                >
                  <div className="grid gap-4 md:grid-cols-[11rem_1fr] md:gap-8">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-2xs tabular tracking-[0.16em] text-accent">
                        {String(sectionIndex + 1).padStart(2, '0')}
                      </span>
                      <h2 className="display text-2xl leading-tight tracking-[-0.015em] text-fg md:text-3xl">
                        {section.heading}
                      </h2>
                    </div>
                    <p className="max-w-2xl text-base leading-relaxed text-fg/85 md:text-lg">
                      {section.body}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- Next project */}
      <section aria-label="Next project" className="border-t border-line bg-surface">
        <div className="container-page py-16 md:py-24">
          <Link
            href={`/work/${next.slug}`}
            data-cursor-label="Next"
            className="group grid gap-8 rounded-xl focus-visible:outline-offset-4 md:grid-cols-12 md:items-center"
          >
            <div className="md:col-span-7">
              <p className="label flex items-center gap-3">
                <span className="text-accent">Next project</span>
                <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
                <span>{next.index} / {total}</span>
              </p>
              <p className="display mt-5 text-5xl leading-[0.9] tracking-[-0.03em] text-fg transition-colors duration-300 group-hover:text-accent md:text-7xl">
                {next.title}
              </p>
              <p className="mt-4 max-w-md text-base text-muted">{next.tagline}</p>
              <span className="mt-7 inline-flex items-center gap-2.5 font-mono text-2xs uppercase tracking-[0.18em] text-fg">
                Read case study
                <ArrowUpRightIcon className="h-3.5 w-3.5 text-accent transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </div>

            <div className="relative overflow-hidden rounded-xl border border-line md:col-span-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Poster
                  src={next.poster}
                  slug={next.slug}
                  alt=""
                  sizes="(min-width: 768px) 40vw, 92vw"
                  className="object-cover object-center transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                />
              </div>
            </div>
          </Link>
        </div>
      </section>
    </article>
  );
}
