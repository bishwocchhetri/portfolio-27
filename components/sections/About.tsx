import Image from 'next/image';
import { Reveal } from '@/components/ui/Reveal';
import { SplitText } from '@/components/ui/SplitText';
import type { EducationEntry, ExperienceEntry, SiteContent } from '@/types/content';

type AboutProps = {
  heading: string;
  photo: SiteContent['about']['photo'];
  paragraphs: string[];
  principles: SiteContent['about']['principles'];
  experienceHeading: string;
  educationHeading: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
};

export function About({
  heading,
  photo,
  paragraphs,
  principles,
  experienceHeading,
  educationHeading,
  experience,
  education,
}: AboutProps) {
  return (
    <section id="about" className="relative border-t border-line py-section">
      <div className="container-page">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-10">
          {/* Sticky narrative column */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <p className="flex items-center gap-3 font-mono text-2xs uppercase tracking-[0.18em] text-muted">
                <span className="text-accent">03</span>
                <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
                <span>About</span>
              </p>

              <h2 className="display mt-6 text-4xl leading-[0.98] tracking-[-0.025em] text-balance md:text-5xl xl:text-6xl">
                <SplitText text={heading} />
              </h2>

              <figure className="mt-8">
                <div className="relative aspect-[4/5] w-full max-w-[220px] overflow-hidden rounded-lg border border-line bg-surface">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 1024px) 220px, 60vw"
                    className="object-cover object-[50%_22%]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/30 to-transparent"
                  />
                </div>
                <figcaption className="mt-3 flex items-center gap-3 font-mono text-2xs uppercase tracking-[0.18em] text-muted">
                  <span aria-hidden="true" className="h-px w-6 bg-accent" />
                  {photo.caption}
                </figcaption>
              </figure>

              <div className="mt-8 flex flex-col gap-5">
                {paragraphs.map((paragraph, index) => (
                  <p
                    key={paragraph.slice(0, 24)}
                    className={
                      index === 0
                        ? 'max-w-xl text-base leading-relaxed text-fg/85 md:text-lg'
                        : 'max-w-xl text-base leading-relaxed text-muted'
                    }
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <ul className="mt-12 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                {principles.map((principle) => (
                  <li
                    key={principle.title}
                    className="rounded-lg border border-line bg-surface p-4"
                  >
                    <p className="font-mono text-2xs uppercase tracking-[0.14em] text-accent">
                      {principle.title}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-muted">{principle.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Timeline column */}
          <div className="lg:col-span-7 lg:pl-8">
            <h3 className="label">{experienceHeading}</h3>

            <ol className="mt-7 border-l border-line pl-6 md:pl-8">
              {experience.map((entry) => (
                <li key={`${entry.period}-${entry.org}`} className="relative pb-12 last:pb-0">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[1.9rem] top-1.5 h-3 w-3 rounded-full border-2 border-accent bg-bg md:-left-[2.4rem]"
                  />
                  <Reveal amount={0.2}>
                    <p className="font-mono text-2xs uppercase tracking-[0.16em] text-muted">
                      {entry.period}
                      <span aria-hidden="true" className="px-2 text-line-strong">
                        /
                      </span>
                      {entry.location}
                    </p>
                    <h4 className="display mt-2 text-2xl leading-tight tracking-[-0.015em] text-fg md:text-3xl">
                      {entry.role}
                    </h4>
                    <p className="mt-1.5 font-mono text-xs uppercase tracking-[0.14em] text-accent">
                      {entry.org}
                    </p>
                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-fg/80 md:text-base">
                      {entry.summary}
                    </p>
                    <ul className="mt-4 flex flex-col gap-2.5">
                      {entry.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="flex max-w-2xl gap-3 text-sm leading-relaxed text-muted"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-[0.55em] h-1 w-1 shrink-0 rotate-45 bg-accent"
                          />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                </li>
              ))}
            </ol>

            <h3 className="label mt-16">{educationHeading}</h3>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {education.map((entry) => (
                <li
                  key={entry.title}
                  className="rounded-lg border border-line bg-surface p-5"
                >
                  <p className="label">{entry.period}</p>
                  <p className="mt-2.5 text-base font-medium leading-snug text-fg">{entry.title}</p>
                  <p className="mt-1 text-sm text-muted">{entry.org}</p>
                  <p className="mt-3 text-xs leading-relaxed text-muted">{entry.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
