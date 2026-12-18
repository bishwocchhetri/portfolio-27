'use client';

import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { usePreloader } from '@/components/layout/Preloader';
import { useSmoothScroll } from '@/components/providers/SmoothScroll';
import { HeroVisual } from '@/components/three/HeroVisual';
import { MagneticLink } from '@/components/ui/Button';
import { ArrowDownIcon } from '@/components/ui/icons';
import type { SiteContent } from '@/types/content';

const EASE = [0.16, 1, 0.3, 1] as const;

const stack: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.85, ease: EASE } },
};

type HeroProps = {
  hero: SiteContent['hero'];
  name: string;
  role: string;
  location: string;
  availability: string;
};

export function Hero({ hero, name, role, location, availability }: HeroProps) {
  const { ready } = usePreloader();
  const { scrollTo } = useSmoothScroll();

  const [lineOne, lineTwo, lineThree] = hero.lines;

  return (
    <section id="top" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      <HeroVisual />

      <div className="container-page relative z-10 flex flex-1 flex-col pt-28 md:pt-32">
        {/* Top HUD */}
        <div className="flex items-center justify-between gap-4 font-mono text-2xs uppercase tracking-[0.18em] text-muted">
          <p className="flex items-center gap-2.5">
            <span aria-hidden="true" className="inline-block h-1.5 w-1.5 rounded-full bg-accent animate-pulse-soft" />
            {hero.eyebrow}
          </p>
          <button
            type="button"
            onClick={() => scrollTo('#work')}
            className="group hidden items-center gap-2 rounded-full transition-colors hover:text-fg sm:flex"
          >
            {hero.coords}
            <span aria-hidden="true" className="h-px w-7 bg-line-strong transition-colors group-hover:bg-accent" />
            <ArrowDownIcon className="cue-nudge h-3.5 w-3.5 text-accent" />
            <span className="sr-only">Scroll to selected work</span>
          </button>
        </div>

        {/* Kinetic headline — CSS-driven so it paints before hydration. */}
        <div className="flex flex-1 flex-col justify-center py-12 md:py-16">
          <h1 className="display text-display tracking-[-0.035em] text-fg">
            <span className="block overflow-hidden pb-[0.07em] -mb-[0.07em]">
              <span className="hero-line block" style={{ animationDelay: '0.05s' }}>
                {lineOne}
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.07em] -mb-[0.07em]">
              <span className="hero-line block pl-[0.07em]" style={{ animationDelay: '0.15s' }}>
                {lineTwo}
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
              <span
                className="hero-line block italic text-accent text-shadow-glow"
                style={{ animationDelay: '0.25s' }}
              >
                {lineThree}
              </span>
            </span>
          </h1>
        </div>

        {/* Supporting content cascades in as the preloader curtain lifts. */}
        <motion.div
          variants={stack}
          initial="hidden"
          animate={ready ? 'show' : 'hidden'}
          className="grid gap-8 border-t border-line pb-8 pt-7 md:grid-cols-12 md:items-end md:gap-10 md:pb-10"
        >
          {/* Plain server-rendered <p>: the largest paint above the fold is
              never gated on JS, so mobile LCP lands at first paint. */}
          <p className="max-w-xl text-base leading-relaxed text-fg/85 md:col-span-6 md:text-lg">
            {hero.intro}
          </p>

          <motion.div
            variants={item}
            className="flex flex-wrap items-center gap-3 md:col-span-6 md:justify-end"
          >
            <MagneticLink
              href={hero.primaryCta.href}
              onClick={(event) => {
                event.preventDefault();
                scrollTo(hero.primaryCta.href);
              }}
            >
              {hero.primaryCta.label}
            </MagneticLink>
            <MagneticLink
              href={hero.secondaryCta.href}
              variant="ghost"
              onClick={(event) => {
                event.preventDefault();
                scrollTo(hero.secondaryCta.href);
              }}
            >
              {hero.secondaryCta.label}
            </MagneticLink>
          </motion.div>

          <motion.dl
            variants={item}
            className="grid grid-cols-2 gap-6 border-t border-line pt-6 md:col-span-12 md:grid-cols-3"
          >
            <div>
              <dt className="label">Discipline</dt>
              <dd className="mt-2 text-sm text-fg">{role}</dd>
            </div>
            <div>
              <dt className="label">Based in</dt>
              <dd className="mt-2 text-sm text-fg">{location}</dd>
            </div>
            <div className="hidden md:block">
              <dt className="label">Status</dt>
              <dd className="mt-2 flex items-center gap-2 text-sm text-fg">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                {availability}
              </dd>
            </div>
          </motion.dl>
        </motion.div>
      </div>

      {/* Vertical rail on wide screens */}
      <p
        aria-hidden="true"
        className="pointer-events-none absolute right-5 top-1/2 z-10 hidden -translate-y-1/2 rotate-180 font-mono text-2xs uppercase tracking-[0.34em] text-muted [writing-mode:vertical-rl] xl:block"
      >
        {name} — {role} — {location}
      </p>
    </section>
  );
}
