import { isProduction, isTurnstileConfigured, serverEnv } from '@/lib/env';

/**
 * Cloudflare Turnstile server-side verification.
 * https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
 */

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const MAX_TOKEN_LENGTH = 2048;

export type TurnstileResult = {
  success: boolean;
  /** True when running outside production with no Turnstile secret configured. */
  skipped: boolean;
  errors: string[];
};

export async function verifyTurnstileToken(token: string, remoteIp: string): Promise<TurnstileResult> {
  const env = serverEnv();

  if (!isTurnstileConfigured(env) || !env.TURNSTILE_SECRET_KEY) {
    if (isProduction()) {
      // Fail closed in production: a missing secret is a deployment error and
      // must not silently turn the bot check off.
      console.error('[contact] TURNSTILE_SECRET_KEY is not configured — rejecting submission');
      return { success: false, skipped: false, errors: ['not-configured'] };
    }
    return { success: true, skipped: true, errors: [] };
  }

  if (!token || token.length > MAX_TOKEN_LENGTH) {
    return { success: false, skipped: false, errors: ['missing-input-response'] };
  }

  try {
    const body = new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: token,
    });
    if (remoteIp !== 'unknown') body.set('remoteip', remoteIp);

    const response = await fetch(VERIFY_URL, {
      method: 'POST',
      body,
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error('[contact] turnstile siteverify returned an unexpected status', {
        status: response.status,
      });
      return { success: false, skipped: false, errors: [`http-${response.status}`] };
    }

    const data = (await response.json()) as {
      success?: boolean;
      'error-codes'?: string[];
    };

    return {
      success: data.success === true,
      skipped: false,
      errors: Array.isArray(data['error-codes']) ? data['error-codes'] : [],
    };
  } catch (error) {
    console.error('[contact] turnstile siteverify request failed', {
      error: error instanceof Error ? error.name : 'unknown',
    });
    return { success: false, skipped: false, errors: ['verification-unavailable'] };
  }
}
