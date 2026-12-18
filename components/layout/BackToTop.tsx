'use client';

import { useSmoothScroll } from '@/components/providers/SmoothScroll';
import { ArrowUpIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

export function BackToTop({ className }: { className?: string }) {
  const { scrollTo } = useSmoothScroll();

  return (
    <button
      type="button"
      onClick={() => scrollTo(0)}
      className={cn(
        'group inline-flex items-center gap-2 font-mono text-2xs uppercase tracking-[0.16em] text-muted transition-colors hover:text-accent',
        className,
      )}
    >
      <span className="grid h-8 w-8 place-items-center rounded-full border border-line transition-colors group-hover:border-accent">
        <ArrowUpIcon className="h-3.5 w-3.5" />
      </span>
      Back to top
    </button>
  );
}
