import { cn } from '@/lib/utils';

type MarqueeProps = {
  items: string[];
  reverse?: boolean;
  className?: string;
};

/**
 * Pure-CSS infinite marquee. Decorative — the same words are listed in the
 * skills section in accessible text, so the whole strip is aria-hidden.
 * Pauses on hover, and animations are disabled by the reduced-motion reset.
 */
export function Marquee({ items, reverse = false, className }: MarqueeProps) {
  const copy = (key: string) => (
    <span key={key} className="flex shrink-0 items-center">
      {items.map((item) => (
        <span key={item} className="flex items-center">
          <span className="px-6 font-mono text-xs uppercase tracking-[0.2em] text-fg/80">
            {item}
          </span>
          <span className="h-1 w-1 rotate-45 bg-accent" />
        </span>
      ))}
    </span>
  );

  return (
    <div
      aria-hidden="true"
      className={cn('group relative flex overflow-hidden py-5 mask-fade-x', className)}
    >
      <div
        className={cn(
          'flex w-max shrink-0 items-center will-change-transform group-hover:[animation-play-state:paused]',
          reverse ? 'animate-marquee-reverse' : 'animate-marquee',
        )}
      >
        {copy('a')}
        {copy('b')}
      </div>
    </div>
  );
}
