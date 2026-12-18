'use client';

import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { MagneticLink } from '@/components/ui/Button';
import { ProjectCard } from '@/components/sections/ProjectCard';
import type { Project, SiteContent } from '@/types/content';

type WorkProps = {
  projects: Project[];
  copy: SiteContent['sectionCopy']['work'];
};

/**
 * Selected work.
 *
 * Scroll storytelling: on desktop with motion allowed, the gallery pins for one
 * viewport and the horizontal track scrubs with vertical scroll (GSAP
 * ScrollTrigger). Without JS, on mobile, or with reduced motion, the exact same
 * markup renders as a readable grid — the pinned layout only exists inside the
 * `.work-pinned` class toggled below.
 */
export function Work({ projects, copy }: WorkProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!section || !viewport || !track) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      section.classList.add('work-pinned');

      const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: viewport,
          start: 'top top',
          end: () => `+=${distance() + window.innerHeight * 0.35}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${self.progress})`;
            }
            if (counterRef.current) {
              const active = Math.min(
                projects.length,
                Math.max(1, Math.ceil(self.progress * projects.length)),
              );
              counterRef.current.textContent = String(active).padStart(2, '0');
            }
          },
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(track, { clearProps: 'transform' });
        section.classList.remove('work-pinned');
      };
    });

    // Layout settles after fonts / poster aspect boxes; make sure pin distances
    // are recalculated rather than trusting first paint.
    const refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      window.cancelAnimationFrame(refreshFrame);
      mm.revert();
      section.classList.remove('work-pinned');
    };
  }, [projects.length]);

  return (
    <section id="work" ref={sectionRef} className="work relative border-t border-line">
      <div className="container-page pt-24 md:pt-32">
        <SectionHeading index="01" label={copy.label} title={copy.title} note={copy.note} />
      </div>

      <div ref={viewportRef} className="work-viewport relative mt-14 lg:mt-20">
        <div
          ref={trackRef}
          className="work-track flex flex-col gap-16 px-gutter pb-20 sm:gap-20 lg:grid lg:grid-cols-2 lg:gap-x-10 lg:gap-y-24 lg:pb-28"
        >
          {projects.map((project, index) => (
            <div key={project.slug} className="work-card min-w-0">
              <ProjectCard project={project} priority={index === 0} />
            </div>
          ))}

          {/* End card — only part of the pinned horizontal flow */}
          <div className="work-endcard hidden min-w-0 flex-col justify-center gap-6 rounded-xl border border-line bg-surface p-8">
            <p className="label">Next signal</p>
            <p className="display text-4xl leading-[0.98] tracking-[-0.02em] text-fg lg:text-5xl">
              Have a problem that deserves <span className="italic text-accent">this much care?</span>
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              Building something in data, ML or the markets? If it deserves a builder who cares
              about the backend, the numbers and the interface, say hello.
            </p>
            <div className="pt-2">
              <MagneticLink href="#contact">Start a conversation</MagneticLink>
            </div>
          </div>
        </div>

        {/* Progress rail — only visible while the gallery is pinned */}
        <div
          aria-hidden="true"
          className="work-progress pointer-events-none absolute bottom-8 left-gutter right-gutter z-10 hidden items-center gap-5 lg:gap-8"
        >
          <span className="font-mono text-2xs uppercase tracking-[0.18em] text-muted">
            <span ref={counterRef} className="tabular text-fg">
              01
            </span>{' '}
            / {String(projects.length).padStart(2, '0')}
          </span>
          <div className="h-px flex-1 bg-line-strong">
            <div ref={progressRef} className="h-full origin-left bg-accent" style={{ transform: 'scaleX(0)' }} />
          </div>
          <span className="font-mono text-2xs uppercase tracking-[0.18em] text-muted">
            Scroll to move
          </span>
        </div>
      </div>
    </section>
  );
}
