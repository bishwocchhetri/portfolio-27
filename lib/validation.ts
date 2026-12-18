import { z } from 'zod';

/**
 * Contact form contract — imported by both the client form (instant feedback)
 * and the route handler (authoritative check). Keep this file free of any
 * server-only imports so it stays safe in the browser bundle.
 */

/** C0/C1 control characters except tab (\t), newline (\n) and carriage return (\r). */
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/;

/** Single-line fields must not contain any control characters at all (header injection). */
const SINGLE_LINE = /^[^\u0000-\u001F\u007F-\u009F]+$/;

export const CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  emailMax: 254,
  subjectMax: 100,
  messageMin: 20,
  messageMax: 5000,
} as const;

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(CONTACT_LIMITS.nameMin, 'Please tell me your name.')
    .max(CONTACT_LIMITS.nameMax, 'That name is a little too long.')
    .regex(SINGLE_LINE, 'Please use plain letters and spaces in your name.'),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'An email address is required so I can reply.')
    .max(CONTACT_LIMITS.emailMax, 'That email address is too long.')
    .regex(SINGLE_LINE, 'Please check your email address.')
    .pipe(z.email('That email address does not look right.')),

  subject: z
    .string()
    .trim()
    .min(1, 'Pick a subject.')
    .max(CONTACT_LIMITS.subjectMax, 'That subject is too long.')
    .regex(SINGLE_LINE, 'Please keep the subject on one plain line.'),

  message: z
    .string()
    .trim()
    .min(CONTACT_LIMITS.messageMin, 'Tell me a little more — at least 20 characters.')
    .max(CONTACT_LIMITS.messageMax, 'That message is over 5,000 characters. Email me directly for long briefs.')
    .refine((value) => !CONTROL_CHARS.test(value), 'Your message contains characters that cannot be sent.'),
});

export type ContactField = 'name' | 'email' | 'subject' | 'message';

export type ContactPayload = z.infer<typeof contactFormSchema>;

export const CONTACT_FIELDS: readonly ContactField[] = ['name', 'email', 'subject', 'message'];

/** First error message per known field, keyed so the client can map it to inputs. */
export function contactFieldErrors(error: z.ZodError): Partial<Record<ContactField, string>> {
  const flattened = z.flattenError(error).fieldErrors as Partial<
    Record<ContactField, string[] | undefined>
  >;
  const result: Partial<Record<ContactField, string>> = {};

  for (const field of CONTACT_FIELDS) {
    const messages = flattened[field];
    if (Array.isArray(messages) && messages[0]) result[field] = messages[0];
  }

  return result;
}
