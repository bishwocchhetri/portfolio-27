import Image from 'next/image';
import { getPoster } from '@/data/posters';

type PosterProps = {
  src: string;
  slug: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/**
 * next/image wrapper that attaches the generated blur placeholder.
 * The container must be positioned (fill layout); callers supply the aspect.
 */
export function Poster({ src, slug, alt, sizes, priority = false, className }: PosterProps) {
  const meta = getPoster(slug);

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={priority}
      fetchPriority={priority ? 'high' : undefined}
      placeholder={meta ? 'blur' : 'empty'}
      blurDataURL={meta?.blurDataURL}
      className={className}
    />
  );
}
