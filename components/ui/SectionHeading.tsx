import type { ReactNode } from 'react';
import { SplitText } from '@/components/ui/SplitText';
import { cn } from '@/lib/utils';

type SectionHeadingProps = {
  index: string;
  label: string;
  title: string;
  note?: ReactNode;
  className?: string;
};

/** Shared section header: numbered mono eyebrow + masked display title. */
export function SectionHeading({ index, label, title, note, className }: SectionHeadingProps) {
  return (
    <header className={cn('max-w-4xl', className)}>
      <p className="flex items-center gap-3 font-mono text-2xs uppercase tracking-[0.18em] text-muted">
        <span className="text-accent">{index}</span>
        <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
        <span>{label}</span>
      </p>
      <h2 className="display mt-6 text-4xl leading-[0.98] tracking-[-0.025em] text-balance md:text-5xl lg:text-6xl">
        <SplitText text={title} />
      </h2>
      {note ? <div className="mt-6 max-w-xl text-base text-muted md:text-lg">{note}</div> : null}
    </header>
  );
}
