'use client';

import { useEffect } from 'react';
import { buttonBase, buttonVariants } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Route errors are already logged by Next on the server. This keeps the
    // client console useful without ever surfacing internals to the visitor.
    console.error('[app] unexpected error', error.digest ?? 'no-digest');
  }, [error]);

  return (
    <section className="flex min-h-[70svh] items-center">
      <div className="container-page py-32">
        <p className="label flex items-center gap-3">
          <span className="text-danger">Interrupted</span>
          <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
          Unexpected error
        </p>
        <h1 className="display mt-6 max-w-3xl text-4xl leading-[0.95] md:text-6xl">
          The signal dropped for a <span className="italic text-accent">moment.</span>
        </h1>
        <p className="mt-6 max-w-md text-base text-muted">
          Something failed while rendering this view. Trying again usually fixes it.
        </p>
        <button type="button" onClick={reset} className={cn(buttonBase, buttonVariants.primary, 'mt-10')}>
          Try again
        </button>
      </div>
    </section>
  );
}
