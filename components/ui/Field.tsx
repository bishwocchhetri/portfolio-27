'use client';

import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export const fieldControl =
  'w-full rounded-md border border-line bg-surface px-4 text-base text-fg placeholder:text-muted/70 transition-colors duration-200 hover:border-line-strong focus:border-accent focus:outline-none focus-visible:outline-none aria-[invalid=true]:border-danger';

type FieldShellProps = {
  label: string;
  error?: string;
  hint?: ReactNode;
  className?: string;
  children: (ids: { id: string; errorId: string | undefined; invalid: boolean }) => ReactNode;
};

function FieldShell({ label, error, hint, className, children }: FieldShellProps) {
  const id = useId();
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={id} className="label text-fg/80">
        {label}
      </label>
      {children({ id, errorId, invalid: Boolean(error) })}
      {error ? (
        <p id={errorId} role="alert" className="text-xs leading-relaxed text-danger">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs leading-relaxed text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

type TextFieldProps = {
  label: string;
  error?: string;
  hint?: ReactNode;
  className?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'id'>;

export function TextField({ label, error, hint, className, ...props }: TextFieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={className}>
      {({ id, errorId, invalid }) => (
        <input
          id={id}
          {...props}
          aria-invalid={invalid || undefined}
          aria-describedby={errorId}
          className={cn(fieldControl, 'h-12')}
        />
      )}
    </FieldShell>
  );
}

type TextAreaFieldProps = {
  label: string;
  error?: string;
  hint?: ReactNode;
  className?: string;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className' | 'id'>;

export function TextAreaField({ label, error, hint, className, ...props }: TextAreaFieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={className}>
      {({ id, errorId, invalid }) => (
        <textarea
          id={id}
          {...props}
          aria-invalid={invalid || undefined}
          aria-describedby={errorId}
          className={cn(fieldControl, 'min-h-40 resize-y py-3 leading-relaxed')}
        />
      )}
    </FieldShell>
  );
}
