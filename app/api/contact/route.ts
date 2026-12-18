import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { isProduction } from '@/lib/env';
import { sendContactEmail } from '@/lib/mail';
import { getClientIp, rateLimitContact } from '@/lib/rate-limit';
import { siteUrl } from '@/lib/seo';
import { verifyTurnstileToken } from '@/lib/turnstile';
import { contactFieldErrors, contactFormSchema } from '@/lib/validation';

/**
 * POST /api/contact
 *
 * Defence in depth, in order:
 *  1. Origin allowlist (CSRF / cross-site form posts)
 *  2. JSON content type + request body size limit
 *  3. Honeypot field — silently accepted, never sent
 *  4. Rate limit keyed by a salted SHA-256 hash of the client IP
 *  5. Zod validation with length + control-character limits
 *  6. Cloudflare Turnstile siteverify (fails closed in production)
 *  7. Resend delivery (plain text), generic errors only back to the client
 *
 * Nothing internal (stack traces, provider messages, env names, IPs) is ever
 * returned in a response body; details go to server logs.
 */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 12_000;
const NO_STORE = { 'Cache-Control': 'no-store' } as const;

type ApiError = {
  ok: false;
  code:
    | 'forbidden'
    | 'unsupported_media_type'
    | 'payload_too_large'
    | 'bad_request'
    | 'rate_limited'
    | 'invalid'
    | 'verification_failed'
    | 'delivery_failed'
    | 'server_error';
  message: string;
  fields?: Partial<Record<'name' | 'email' | 'subject' | 'message', string>>;
};

function jsonOk(body: { ok: true; message: string }, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

function jsonError(
  status: number,
  code: ApiError['code'],
  message: string,
  extra?: { fields?: ApiError['fields']; headers?: Record<string, string> },
): NextResponse {
  const body: ApiError = { ok: false, code, message, ...(extra?.fields ? { fields: extra.fields } : {}) };
  return NextResponse.json(body, {
    status,
    headers: { ...NO_STORE, ...(extra?.headers ?? {}) },
  });
}

/** Origins allowed to call this endpoint for the given request. */
function allowedOrigins(request: Request): Set<string> {
  const origins = new Set<string>();

  try {
    origins.add(new URL(siteUrl()).origin);
  } catch {
    // A malformed NEXT_PUBLIC_SITE_URL is reported by lib/seo consumers; the
    // request's own origin check below still applies.
  }

  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const fallbackProto = new URL(request.url).protocol.replace(':', '');
  if (host) {
    const firstHost = host.split(',')[0]?.trim();
    if (firstHost) origins.add(`${forwardedProto || (isProduction() ? 'https' : fallbackProto)}://${firstHost}`);
  }

  if (!isProduction()) origins.add(new URL(request.url).origin);

  return origins;
}

export async function POST(request: Request): Promise<NextResponse> {
  const requestId = randomUUID().slice(0, 8);

  try {
    // 1. Origin check ---------------------------------------------------------
    const origin = request.headers.get('origin');
    if (!origin || !allowedOrigins(request).has(origin)) {
      console.warn('[contact] rejected: origin not allowed', { requestId });
      return jsonError(403, 'forbidden', 'This form can only be submitted from the portfolio site.');
    }

    // 2. Content type and size ------------------------------------------------
    const contentType = request.headers.get('content-type')?.toLowerCase() ?? '';
    if (!contentType.startsWith('application/json')) {
      return jsonError(415, 'unsupported_media_type', 'Requests must be sent as JSON.');
    }

    const declaredLength = Number(request.headers.get('content-length') ?? '0');
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
      return jsonError(413, 'payload_too_large', 'That message is too large to send.');
    }

    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) {
      return jsonError(413, 'payload_too_large', 'That message is too large to send.');
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return jsonError(400, 'bad_request', 'The request body could not be read.');
    }

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return jsonError(400, 'bad_request', 'The request body could not be read.');
    }
    const body = parsed as Record<string, unknown>;

    // 3. Honeypot — bots that fill every field are thanked and ignored. -------
    if (typeof body.company === 'string' && body.company.trim() !== '') {
      console.info('[contact] honeypot triggered — submission discarded', { requestId });
      return jsonOk({ ok: true, message: 'Message received.' });
    }

    // 4. Rate limit -----------------------------------------------------------
    const ip = getClientIp(request);
    const limit = await rateLimitContact(ip);
    if (!limit.success) {
      const retryAfter = Math.max(1, Math.ceil((limit.reset - Date.now()) / 1000));
      console.warn('[contact] rate limited', { requestId });
      return jsonError(
        429,
        'rate_limited',
        'Too many messages in a short time. Please wait a few minutes or email me directly.',
        { headers: { 'Retry-After': String(retryAfter) } },
      );
    }

    // 5. Validation -----------------------------------------------------------
    const validation = contactFormSchema.safeParse({
      name: body.name,
      email: body.email,
      subject: body.subject,
      message: body.message,
    });

    if (!validation.success) {
      const fields = contactFieldErrors(validation.error);
      return jsonError(422, 'invalid', 'Please check the highlighted fields and try again.', { fields });
    }

    // 6. Turnstile ------------------------------------------------------------
    const turnstileToken = typeof body.turnstileToken === 'string' ? body.turnstileToken : '';
    const verification = await verifyTurnstileToken(turnstileToken, ip);
    if (!verification.success) {
      console.warn('[contact] turnstile rejected the submission', {
        requestId,
        errors: verification.errors,
      });
      return jsonError(
        400,
        'verification_failed',
        'We could not confirm that you are human. Please complete the check and try again.',
      );
    }

    // 7. Delivery -------------------------------------------------------------
    const result = await sendContactEmail(validation.data);

    if (result.status === 'unconfigured') {
      console.error('[contact] delivery unavailable: mail is not configured', { requestId });
      return jsonError(
        503,
        'delivery_failed',
        'The contact form is temporarily unavailable. Please email me directly instead.',
      );
    }

    if (result.status === 'failed') {
      console.error('[contact] delivery failed', { requestId, reason: result.reason });
      return jsonError(
        502,
        'delivery_failed',
        'Your message could not be delivered right now. Please try again shortly or email me directly.',
      );
    }

    console.info('[contact] message accepted', {
      requestId,
      status: result.status,
      ...(result.status === 'sent' ? { deliveryId: result.id } : {}),
    });

    return jsonOk({ ok: true, message: 'Message received.' });
  } catch (error) {
    console.error('[contact] unexpected error', {
      requestId,
      error: error instanceof Error ? error.name : 'unknown',
    });
    return jsonError(500, 'server_error', 'Something went wrong on our side. Please try again or email me directly.');
  }
}
