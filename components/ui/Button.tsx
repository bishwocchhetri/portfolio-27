'use client';

import type { MouseEvent, ReactNode } from 'react';
import { useMagnetic } from '@/hooks/useMagnetic';
import { cn } from '@/lib/utils';
import { ArrowUpRightIcon } from '@/components/ui/icons';

export const buttonBase =
  'group relative inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-3.5 font-mono text-2xs font-medium uppercase tracking-[0.18em] transition-[background-color,border-color,color,opacity] duration-300 disabled:cursor-wait disabled:opacity-60';

export const buttonVariants = {
  primary: 'bg-accent text-accent-ink hover:bg-accent-bright',
  ghost: 'border border-line-strong text-fg hover:border-accent hover:text-accent',
} as const;

type MagneticLinkProps = {
  href: string;
  children: ReactNode;
  variant?: keyof typeof buttonVariants;
  className?: string;
  external?: boolean;
  cursorLabel?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
};

/** Pill link with magnetic pull and an arrow that slides on hover. */
export function MagneticLink({
  href,
  children,
  variant = 'primary',
  className,
  external = false,
  cursorLabel,
  onClick,
}: MagneticLinkProps) {
  const ref = useMagnetic<HTMLAnchorElement>({ strength: 0.2 });

  return (
    <a
      ref={ref}
      href={href}
      onClick={onClick}
      data-cursor-label={cursorLabel}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cn(buttonBase, buttonVariants[variant], 'will-change-transform', className)}
    >
      <span>{children}</span>
      <ArrowUpRightIcon className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </a>
  );
}
