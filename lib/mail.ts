import { Resend } from 'resend';
import { canSendMail, isProduction, serverEnv } from '@/lib/env';
import type { ContactPayload } from '@/lib/validation';

/**
 * Email delivery for contact-form submissions via Resend.
 * Plain text only: no HTML injection surface, no tracking pixels, and the
 * reply goes straight to the visitor's address via `replyTo`.
 */

export type SendResult =
  | { status: 'sent'; id: string }
  | { status: 'dry-run' }
  | { status: 'unconfigured' }
  | { status: 'failed'; reason: string };

function recipientList(value: string): string[] {
  return value
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function formatBody(payload: ContactPayload, receivedAt: Date): string {
  return [
    'New message from the portfolio contact form.',
    '',
    `Name:    ${payload.name}`,
    `Email:   ${payload.email}`,
    `Subject: ${payload.subject}`,
    `Sent:    ${receivedAt.toISOString()}`,
    '',
    'Message',
    '-------',
    payload.message,
    '',
    '---',
    'Reply directly to this email to answer the sender.',
  ].join('\n');
}

export async function sendContactEmail(payload: ContactPayload): Promise<SendResult> {
  const env = serverEnv();

  if (!canSendMail(env) || !env.RESEND_API_KEY || !env.CONTACT_FROM_EMAIL || !env.CONTACT_TO_EMAIL) {
    if (isProduction()) {
      console.error('[contact] mail delivery is not configured — RESEND_API_KEY, CONTACT_FROM_EMAIL and CONTACT_TO_EMAIL are required');
      return { status: 'unconfigured' };
    }

    // Development dry run: validate, log that a message would have been sent,
    // and never touch the network.
    console.info('[contact] dry run (mail not configured) — nothing was sent', {
      name: payload.name,
      email: payload.email,
      subject: payload.subject,
      messageLength: payload.message.length,
    });
    return { status: 'dry-run' };
  }

  const recipients = recipientList(env.CONTACT_TO_EMAIL);
  if (recipients.length === 0) {
    console.error('[contact] CONTACT_TO_EMAIL does not contain a valid address');
    return { status: 'unconfigured' };
  }

  const resend = new Resend(env.RESEND_API_KEY);

  try {
    const { data, error } = await resend.emails.send({
      from: env.CONTACT_FROM_EMAIL,
      to: recipients,
      replyTo: payload.email,
      subject: `[Portfolio] ${payload.subject} — ${payload.name}`,
      text: formatBody(payload, new Date()),
    });

    if (error) {
      console.error('[contact] Resend rejected the message', {
        name: error.name,
        message: error.message,
      });
      return { status: 'failed', reason: 'provider-rejected' };
    }

    return { status: 'sent', id: data?.id ?? 'unknown' };
  } catch (error) {
    console.error('[contact] Resend request failed', {
      error: error instanceof Error ? error.name : 'unknown',
    });
    return { status: 'failed', reason: 'provider-unreachable' };
  }
}
