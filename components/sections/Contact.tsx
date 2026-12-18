'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useSound } from '@/components/providers/SoundProvider';
import { TextAreaField, TextField } from '@/components/ui/Field';
import { LocalTime } from '@/components/ui/LocalTime';
import { Magnetic } from '@/components/ui/Magnetic';
import { Reveal } from '@/components/ui/Reveal';
import { SplitText } from '@/components/ui/SplitText';
import { buttonBase, buttonVariants } from '@/components/ui/Button';
import { ArrowUpRightIcon, CheckIcon, SpinnerIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';
import {
  CONTACT_FIELDS,
  CONTACT_LIMITS,
  contactFieldErrors,
  contactFormSchema,
} from '@/lib/validation';
import type { ContactField } from '@/lib/validation';
import type { SiteContent, Social } from '@/types/content';

type TurnstileOptions = {
  sitekey: string;
  theme?: 'light' | 'dark' | 'auto';
  size?: 'normal' | 'compact' | 'flexible';
  appearance?: 'always' | 'execute' | 'interaction-only';
  callback?: (token: string) => void;
  'expired-callback'?: () => void;
  'error-callback'?: () => void;
  'timeout-callback'?: () => void;
};

type TurnstileApi = {
  render: (container: HTMLElement, options: TurnstileOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/** Public site key — inlined at build time. Empty in local development. */
const TURNSTILE_SITE_KEY = (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '').trim();
const TURNSTILE_SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

type FormValues = {
  name: string;
  email: string;
  subject: string;
  /** Honeypot — real visitors never see or fill this. */
  company: string;
  message: string;
};

type FieldErrors = Partial<Record<ContactField, string>>;

type ContactResponse = {
  ok?: boolean;
  code?: string;
  message?: string;
  fields?: FieldErrors;
};

type ContactProps = {
  contact: SiteContent['contact'];
  email: string;
  location: string;
  timeZone: string;
  socials: Social[];
};

const EASE = [0.16, 1, 0.3, 1] as const;

function emptyValues(subject: string): FormValues {
  return { name: '', email: '', subject, company: '', message: '' };
}

export function Contact({ contact, email, location, timeZone, socials }: ContactProps) {
  const headingId = useId();
  const subjectErrorId = `${headingId}-subject-error`;
  const honeypotId = `${headingId}-company`;
  const defaultSubject = contact.subjects[0] ?? '';

  const { theme } = useTheme();
  const { play } = useSound();

  const [values, setValues] = useState<FormValues>(() => emptyValues(defaultSubject));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
  const [sentName, setSentName] = useState('');
  const [captchaError, setCaptchaError] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const turnstileTokenRef = useRef('');

  const showForm = status !== 'success';
  const submitting = status === 'submitting';

  /* ---------------------------------------------------------------- Turnstile */

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !showForm) return;
    const container = widgetRef.current;
    if (!container) return;

    let cancelled = false;
    let script: HTMLScriptElement | null = null;

    const renderWidget = (api: TurnstileApi) => {
      if (cancelled || widgetIdRef.current) return;
      try {
        widgetIdRef.current = api.render(container, {
          sitekey: TURNSTILE_SITE_KEY,
          theme,
          size: 'flexible',
          appearance: 'always',
          callback: (token) => {
            turnstileTokenRef.current = token;
          },
          'expired-callback': () => {
            turnstileTokenRef.current = '';
          },
          'timeout-callback': () => {
            turnstileTokenRef.current = '';
          },
          'error-callback': () => {
            turnstileTokenRef.current = '';
          },
        });
        setCaptchaError(false);
      } catch {
        setCaptchaError(true);
      }
    };

    const onLoad = () => {
      if (!cancelled && window.turnstile) renderWidget(window.turnstile);
    };

    const onError = () => {
      if (!cancelled) setCaptchaError(true);
    };

    const start = () => {
      if (cancelled) return;
      if (window.turnstile) {
        renderWidget(window.turnstile);
        return;
      }
      script = document.querySelector<HTMLScriptElement>(`script[src="${TURNSTILE_SCRIPT_SRC}"]`);
      if (!script) {
        script = document.createElement('script');
        script.src = TURNSTILE_SCRIPT_SRC;
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', onLoad);
      script.addEventListener('error', onError);
    };

    // The widget is only fetched once the visitor is close to the form.
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          start();
        }
      },
      { rootMargin: '320px 0px' },
    );
    observer.observe(container);

    return () => {
      cancelled = true;
      observer.disconnect();
      script?.removeEventListener('load', onLoad);
      script?.removeEventListener('error', onError);

      const widgetId = widgetIdRef.current;
      widgetIdRef.current = null;
      turnstileTokenRef.current = '';
      if (widgetId && window.turnstile) {
        try {
          window.turnstile.remove(widgetId);
        } catch {
          // The widget was already removed with its container.
        }
      }
    };
  }, [showForm, theme]);

  const resetTurnstile = useCallback(() => {
    turnstileTokenRef.current = '';
    const widgetId = widgetIdRef.current;
    if (widgetId && window.turnstile) {
      try {
        window.turnstile.reset(widgetId);
      } catch {
        // Widget not currently mounted; the next render creates a fresh one.
      }
    }
  }, []);

  /* ------------------------------------------------------------- Form helpers */

  const focusField = useCallback((field: ContactField) => {
    const form = formRef.current;
    if (!form) return;

    if (field === 'subject') {
      const target =
        form.querySelector<HTMLInputElement>('input[name="subject"]:checked') ??
        form.querySelector<HTMLInputElement>('input[name="subject"]');
      target?.focus();
      return;
    }

    const element = form.elements.namedItem(field);
    if (element instanceof HTMLElement) element.focus();
  }, []);

  const updateField = useCallback((field: keyof FormValues, value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }));
    if (field === 'company') return;

    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }, []);

  // The confirmation only mounts after the form's exit animation, so focus is
  // moved with a callback ref at the moment the heading enters the DOM.
  const focusSuccess = useCallback((node: HTMLHeadingElement | null) => {
    if (node) node.focus();
  }, []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const parsed = contactFormSchema.safeParse({
      name: values.name,
      email: values.email,
      subject: values.subject,
      message: values.message,
    });

    if (!parsed.success) {
      const fieldErrors = contactFieldErrors(parsed.error);
      setErrors(fieldErrors);
      setFormError(null);
      const firstInvalid = CONTACT_FIELDS.find((field) => fieldErrors[field]);
      if (firstInvalid) focusField(firstInvalid);
      return;
    }

    setErrors({});
    setFormError(null);

    if (TURNSTILE_SITE_KEY && !turnstileTokenRef.current) {
      setFormError('Please complete the human check above the button, then send the message again.');
      return;
    }

    setStatus('submitting');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...parsed.data,
          company: values.company,
          turnstileToken: turnstileTokenRef.current,
        }),
      });

      let data: ContactResponse = {};
      try {
        data = (await response.json()) as ContactResponse;
      } catch {
        // Non-JSON error page (proxy, platform failure) — use the generic copy.
      }

      if (response.ok && data.ok) {
        setSentName(parsed.data.name.split(/\s+/)[0] ?? '');
        setValues(emptyValues(defaultSubject));
        setErrors({});
        setFormError(null);
        setStatus('success');
        play('success');
        return;
      }

      if (response.status === 422 && data.fields) {
        setErrors(data.fields);
        setStatus('idle');
        const firstInvalid = CONTACT_FIELDS.find((field) => data.fields?.[field]);
        if (firstInvalid) focusField(firstInvalid);
        return;
      }

      setStatus('idle');
      setFormError(
        data.message ?? 'Your message could not be sent. Please try again, or email me directly.',
      );
      play('error');
      // Tokens are single-use / may have been consumed — start a fresh check.
      resetTurnstile();
    } catch {
      setStatus('idle');
      setFormError(
        'The network dropped before your message was sent. Check your connection and try again.',
      );
      play('error');
      resetTurnstile();
    }
  };

  const sendAnother = () => {
    setStatus('idle');
    setSentName('');
    setErrors({});
    setFormError(null);
    window.requestAnimationFrame(() => focusField('name'));
  };

  return (
    <section
      id="contact"
      aria-labelledby={`${headingId}-title`}
      className="relative isolate overflow-hidden border-t border-line py-section"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 left-1/2 -z-10 h-[34rem] w-[min(120vw,68rem)] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,var(--glow),transparent_68%)]"
      />

      <div className="container-page">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Intro column */}
          <div className="lg:col-span-5">
            <p className="flex items-center gap-3 font-mono text-2xs uppercase tracking-[0.18em] text-muted">
              <span className="text-accent">04</span>
              <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
              <span>{contact.eyebrow}</span>
            </p>

            <h2
              id={`${headingId}-title`}
              className="display mt-6 text-4xl leading-[0.96] tracking-[-0.025em] text-fg md:text-5xl xl:text-6xl"
            >
              <SplitText text={contact.heading} />
            </h2>

            <p className="mt-7 max-w-md text-base leading-relaxed text-muted md:text-lg">
              {contact.blurb}
            </p>

            <dl className="mt-10 grid gap-x-8 gap-y-7 border-t border-line pt-8 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="label">Direct</dt>
                <dd className="mt-2.5">
                  <a
                    href={`mailto:${email}`}
                    data-cursor-label="Email"
                    className="link-underline break-all text-lg text-fg transition-colors hover:text-accent md:text-xl"
                  >
                    {email}
                  </a>
                </dd>
              </div>

              <div>
                <dt className="label">Response</dt>
                <dd className="mt-2.5 text-sm leading-relaxed text-fg/85">{contact.responseTime}</dd>
              </div>

              <div>
                <dt className="label">Local time</dt>
                <dd className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-fg/85">
                  <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent animate-pulse-soft" />
                  <LocalTime timeZone={timeZone} />
                  <span className="text-muted">— {location}</span>
                </dd>
              </div>

              <div className="sm:col-span-2">
                <dt className="label">Elsewhere</dt>
                <dd className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2">
                  {socials.map((social) => (
                    <a
                      key={social.href}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm text-fg/85 transition-colors hover:text-accent"
                    >
                      <span className="link-underline">{social.label}</span>
                      <ArrowUpRightIcon className="h-3 w-3" />
                    </a>
                  ))}
                </dd>
              </div>
            </dl>
          </div>

          {/* Form column */}
          <div className="lg:col-span-7">
            <Reveal amount={0.1}>
              <div className="relative overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-[0_40px_120px_-70px_rgba(0,0,0,0.75)] sm:p-8 md:p-10">
                <AnimatePresence mode="wait" initial={false}>
                  {showForm ? (
                    <motion.form
                      key="form"
                      ref={formRef}
                      onSubmit={onSubmit}
                      noValidate
                      aria-busy={submitting}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="relative flex flex-col gap-6"
                    >
                      {/* Honeypot: off-screen, hidden from assistive tech and keyboard. */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-[9999px] top-0 h-px w-px overflow-hidden"
                      >
                        <label htmlFor={honeypotId}>Company</label>
                        <input
                          id={honeypotId}
                          name="company"
                          type="text"
                          tabIndex={-1}
                          autoComplete="off"
                          value={values.company}
                          onChange={(event) => updateField('company', event.target.value)}
                        />
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <TextField
                          label="Name"
                          name="name"
                          autoComplete="name"
                          placeholder="Your name"
                          value={values.name}
                          onChange={(event) => updateField('name', event.target.value)}
                          error={errors.name}
                          maxLength={CONTACT_LIMITS.nameMax}
                          required
                        />
                        <TextField
                          label="Email"
                          name="email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          spellCheck={false}
                          placeholder="you@company.com"
                          value={values.email}
                          onChange={(event) => updateField('email', event.target.value)}
                          error={errors.email}
                          maxLength={CONTACT_LIMITS.emailMax}
                          required
                        />
                      </div>

                      <fieldset aria-describedby={errors.subject ? subjectErrorId : undefined}>
                        <legend className="label text-fg/80">What is this about?</legend>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {contact.subjects.map((subject) => (
                            <label key={subject} className="cursor-pointer">
                              <input
                                type="radio"
                                name="subject"
                                value={subject}
                                checked={values.subject === subject}
                                onChange={() => updateField('subject', subject)}
                                className="peer sr-only"
                              />
                              <span className="inline-flex rounded-full border border-line px-4 py-2 font-mono text-2xs uppercase tracking-[0.14em] text-muted transition-colors duration-200 hover:border-line-strong hover:text-fg peer-checked:border-accent peer-checked:bg-accent peer-checked:text-accent-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                                {subject}
                              </span>
                            </label>
                          ))}
                        </div>
                        {errors.subject ? (
                          <p id={subjectErrorId} role="alert" className="mt-2 text-xs leading-relaxed text-danger">
                            {errors.subject}
                          </p>
                        ) : null}
                      </fieldset>

                      <TextAreaField
                        label="Message"
                        name="message"
                        placeholder="What are you building? Timeline, constraints, links — anything that helps."
                        value={values.message}
                        onChange={(event) => updateField('message', event.target.value)}
                        error={errors.message}
                        maxLength={CONTACT_LIMITS.messageMax}
                        hint={
                          <span className="tabular">
                            {values.message.trim().length} / {CONTACT_LIMITS.messageMax} characters
                          </span>
                        }
                        required
                      />

                      {TURNSTILE_SITE_KEY ? (
                        <div className="flex flex-col gap-2">
                          <div
                            ref={widgetRef}
                            className="min-h-[65px] w-full max-w-full overflow-hidden"
                          />
                          {captchaError ? (
                            <p role="alert" className="text-xs leading-relaxed text-danger">
                              The human check could not load. Please refresh the page, or email{' '}
                              <a className="underline" href={`mailto:${email}`}>
                                {email}
                              </a>{' '}
                              directly.
                            </p>
                          ) : (
                            <p className="text-xs leading-relaxed text-muted">
                              Protected by Cloudflare Turnstile — it usually checks itself.
                            </p>
                          )}
                        </div>
                      ) : null}

                      {formError ? (
                        <p
                          role="alert"
                          className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm leading-relaxed text-danger"
                        >
                          {formError}
                        </p>
                      ) : null}

                      <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                        <p className="max-w-[17rem] text-xs leading-relaxed text-muted">
                          No newsletter, no CRM. Your note lands straight in my inbox.
                        </p>
                        <Magnetic strength={0.18}>
                          <button
                            type="submit"
                            disabled={submitting}
                            data-cursor-label="Send"
                            className={cn(buttonBase, buttonVariants.primary, 'w-full sm:w-auto')}
                          >
                            {submitting ? (
                              <>
                                <SpinnerIcon className="h-4 w-4 animate-spin" />
                                <span>Sending…</span>
                              </>
                            ) : (
                              <>
                                <span>Send message</span>
                                <ArrowUpRightIcon className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                              </>
                            )}
                          </button>
                        </Magnetic>
                      </div>
                    </motion.form>
                  ) : (
                    <motion.div
                      key="success"
                      role="status"
                      aria-live="polite"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.45, ease: EASE }}
                      className="flex min-h-[24rem] flex-col items-start justify-center py-6"
                    >
                      <motion.span
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.08, type: 'spring', stiffness: 260, damping: 18 }}
                        className="grid h-14 w-14 place-items-center rounded-full bg-accent text-accent-ink"
                      >
                        <CheckIcon className="h-6 w-6" />
                      </motion.span>
                      <h3
                        ref={focusSuccess}
                        tabIndex={-1}
                        className="display mt-7 text-4xl leading-[0.98] tracking-[-0.02em] text-fg outline-none md:text-5xl"
                      >
                        Message received{sentName ? <span className="text-accent">, {sentName}</span> : null}.
                      </h3>
                      <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
                        Thanks for reaching out. I read everything myself and will get back to you
                        as soon as I can — straight from{' '}
                        <span className="text-fg/85">{email}</span>.
                      </p>
                      <button
                        type="button"
                        onClick={sendAnother}
                        className="mt-9 inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 font-mono text-2xs uppercase tracking-[0.18em] text-fg transition-colors duration-300 hover:border-accent hover:text-accent"
                      >
                        Send another message
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
