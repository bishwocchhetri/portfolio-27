import type { CSSProperties } from 'react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Marquee } from '@/components/ui/Marquee';
import { Tag } from '@/components/ui/Tag';
import type { SkillGroup, SiteContent } from '@/types/content';

type SkillsProps = {
  skills: SkillGroup[];
  marquee: string[];
  copy: SiteContent['sectionCopy']['stack'];
};

type Ring = {
  items: string[];
  radius: number;
  duration: number;
  direction?: 'reverse';
};

const RING_RADII = [20, 32, 42];
const RING_DURATIONS = [38, 52, 68];
const RING_LIMITS = [5, 6, 7];

/** Round-robins the skill list across three concentric rings. */
function buildRings(skills: SkillGroup[]): Ring[] {
  const flat = skills.flatMap((group) => group.items);
  const buckets: string[][] = [[], [], []];

  flat.forEach((item, index) => {
    const bucket = buckets[index % 3];
    if (bucket) bucket.push(item);
  });

  return buckets.map((bucket, index) => ({
    items: bucket.slice(0, RING_LIMITS[index] ?? 5),
    radius: RING_RADII[index] ?? 21,
    duration: RING_DURATIONS[index] ?? 40,
    ...(index === 1 ? { direction: 'reverse' as const } : {}),
  }));
}

/**
 * CSS-only orbital stack map. Decorative (aria-hidden) — the complete, grouped
 * list beneath it carries the same information as real text, so nothing is lost
 * for screen readers, reduced-motion visitors, or if the animation never runs.
 */
function Orbit({ skills, total }: { skills: SkillGroup[]; total: number }) {
  const rings = buildRings(skills);

  return (
    <div
      aria-hidden="true"
      className="orbit relative mx-auto aspect-square w-full max-w-[33rem] select-none overflow-clip [overflow-clip-margin:2.5rem]"
    >
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,var(--glow),transparent_66%)]" />

      {rings.map((ring) => (
        <div
          key={ring.radius}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-line"
          style={{ width: `${ring.radius * 2}cqw`, height: `${ring.radius * 2}cqw` }}
        />
      ))}
      <div className="absolute inset-0 rounded-full border border-dashed border-line" />

      <div className="absolute left-1/2 top-1/2 z-10 flex h-[20cqw] w-[20cqw] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-line bg-bg text-center shadow-[0_0_60px_var(--glow)]">
        <span className="font-mono text-[clamp(0.5rem,1.5cqw,0.66rem)] uppercase tracking-[0.18em] text-accent">
          Stack
        </span>
        <span className="display text-[clamp(1.5rem,6.4cqw,2.6rem)] leading-none text-fg">
          {total}
        </span>
        <span className="font-mono text-[clamp(0.45rem,1.3cqw,0.58rem)] uppercase tracking-[0.18em] text-muted">
          tools
        </span>
      </div>

      {rings.map((ring) => (
        <div
          key={`spin-${ring.radius}`}
          className="orbit-spin"
          data-direction={ring.direction}
          style={{ '--orbit-duration': `${ring.duration}s` } as CSSProperties}
        >
          {ring.items.map((item, index) => {
            const angle = (360 / ring.items.length) * index;

            return (
              <div
                key={`${item}-${index}`}
                className="orbit-chip"
                style={{
                  transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-${ring.radius}cqw)`,
                }}
              >
                <span
                  className="orbit-chip-inner"
                  style={{ '--orbit-duration': `${ring.duration}s` } as CSSProperties}
                >
                  <span
                    className="inline-block whitespace-nowrap rounded-full border border-line-strong bg-raised px-[clamp(0.4rem,1.5cqw,0.8rem)] py-[clamp(0.2rem,0.95cqw,0.42rem)] font-mono text-[clamp(0.5rem,1.75cqw,0.68rem)] uppercase tracking-[0.06em] text-fg shadow-[0_6px_24px_rgba(0,0,0,0.18)]"
                    style={{ transform: `rotate(${-angle}deg)` }}
                  >
                    {item}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function Skills({ skills, marquee, copy }: SkillsProps) {
  const total = new Set(skills.flatMap((group) => group.items)).size;

  return (
    <section id="stack" className="relative border-t border-line bg-surface py-section">
      <div className="container-page">
        <SectionHeading index="02" label={copy.label} title={copy.title} note={copy.note} />
      </div>

      {/* Skill ticker — decorative echo of the list below */}
      <div className="mt-14 border-y border-line bg-bg">
        <Marquee items={marquee} />
      </div>

      <div className="container-page mt-16 md:mt-24">
        <div className="grid gap-16 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-5">
            <Orbit skills={skills} total={total} />
          </div>

          <div className="lg:col-span-7">
            <ul className="divide-y divide-line border-y border-line">
              {skills.map((group, index) => (
                <li key={group.title} className="grid gap-4 py-7 md:grid-cols-[9.5rem_1fr] md:gap-8">
                  <div>
                    <p className="label text-accent">{String(index + 1).padStart(2, '0')}</p>
                    <h3 className="display mt-1.5 text-2xl leading-tight text-fg md:text-3xl">
                      {group.title}
                    </h3>
                  </div>
                  <div>
                    <p className="text-sm leading-relaxed text-muted">{group.note}</p>
                    <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${group.title} skills`}>
                      {group.items.map((item) => (
                        <li key={item}>
                          <Tag>{item}</Tag>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
