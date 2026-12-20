'use client';

import Link from 'next/link';
import { Poster } from '@/components/ui/Poster';
import { Tag } from '@/components/ui/Tag';
import { TiltCard } from '@/components/ui/TiltCard';
import { ArrowUpRightIcon } from '@/components/ui/icons';
import type { Project } from '@/types/content';

/**
 * Project card used in the horizontal gallery. The whole card is one link;
 * the TiltCard adds pointer-reactive 3D rotation, a sheen that follows the
 * cursor, and a slow poster scale + accent light sweep on hover.
 */
export function ProjectCard({ project, priority = false }: { project: Project; priority?: boolean }) {
  return (
    <TiltCard className="group h-full" max={5}>
      <Link
        href={`/work/${project.slug}`}
        data-cursor-label="View case"
        className="flex h-full flex-col rounded-xl focus-visible:outline-offset-4"
      >
        <div className="relative overflow-hidden rounded-xl border border-line bg-surface">
          <div className="relative aspect-[4/5] w-full overflow-hidden">
            <Poster
              src={project.poster}
              slug={project.slug}
              alt={`${project.title} — ${project.tagline}. Interface screenshot.`}
              sizes="(min-width: 1024px) 46vw, 92vw"
              priority={priority}
              className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1 group-hover:scale-[1.06]"
            />

            {/* Readability scrim at the bottom of the artwork */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#050506] via-[#050506]/10 to-transparent"
            />

            {/* Accent light sweep on hover */}
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-700 ease-out group-hover:opacity-100"
              style={{
                background: `radial-gradient(110% 70% at 85% 0%, ${project.accent}40, transparent 60%)`,
              }}
            />

            {/* Sheen that sweeps across the artwork on hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-full w-full skew-x-[-18deg] bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[200%]"
            />

            <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-white/90 backdrop-blur-md">
              {project.index} / {project.year}
            </span>

            <span
              aria-hidden="true"
              className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-accent text-accent-ink opacity-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45 group-hover:opacity-100"
            >
              <ArrowUpRightIcon className="h-4 w-4" />
            </span>

            <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
              <h3 className="display text-4xl leading-[0.9] tracking-[-0.02em] text-white sm:text-5xl">
                {project.title}
              </h3>
              <span className="mb-1 flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-white/75">
                {project.status === 'Live' ? (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 animate-pulse rounded-full"
                    style={{ backgroundColor: project.accent }}
                  />
                ) : null}
                {project.status}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2.5 pt-5">
          <p className="text-sm font-medium text-fg md:text-base">{project.tagline}</p>
          <p className="line-clamp-3 text-sm leading-relaxed text-muted">{project.summary}</p>
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-3" aria-label={`${project.title} technologies`}>
            {project.stack.slice(0, 4).map((item) => (
              <li key={item}>
                <Tag>{item}</Tag>
              </li>
            ))}
          </ul>
        </div>
      </Link>
    </TiltCard>
  );
}
