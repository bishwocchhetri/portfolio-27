import { createHash } from 'node:crypto';
import { isIP } from 'node:net';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { isRateLimitConfigured, serverEnv } from '@/lib/env';

/**
 * Server-side rate limiting for the contact form.
 *
 * - Raw IP addresses are never stored: the key is a SHA-256 hash of the client
 *   IP plus a salt. The salt defaults to a value derived from the Turnstile
 *   secret so there is no extra secret to lose, and can be rotated with
 *   RATE_LIMIT_SALT.
 * - Uses Upstash Redis (sliding window) when configured. If Upstash is absent
 *   or unreachable, a bounded in-memory limiter takes over so a Redis outage
 *   never disables the protection completely (per-instance only).
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MAX_MEMORY_BUCKETS = 5_000;

export type LimitResult = {
  success: boolean;
  limit: number;
  remaining: number;
  /** Epoch milliseconds when the window frees up. */
  reset: number;
};

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const candidates = [
    request.headers.get('x-vercel-forwarded-for'),
    forwarded ? forwarded.split(',')[0] : null,
    request.headers.get('x-real-ip'),
  ];

  for (const candidate of candidates) {
    const value = candidate?.trim();
    if (value && isIP(value)) return value;
  }

  return 'unknown';
}

function hashIp(ip: string): string {
  const env = serverEnv();
  const salt = env.RATE_LIMIT_SALT ?? env.TURNSTILE_SECRET_KEY ?? 'signal-room:dev-salt';
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex');
}

/* --- In-memory fallback ---------------------------------------------------- */

const buckets = new Map<string, number[]>();

function memoryLimit(key: string): LimitResult {
  const now = Date.now();
  const existing = buckets.get(key) ?? [];
  const fresh = existing.filter((timestamp) => now - timestamp < WINDOW_MS);

  if (fresh.length >= MAX_PER_WINDOW) {
    // Refresh insertion order so the oldest *active* key is evicted first.
    buckets.delete(key);
    buckets.set(key, fresh);
    return { success: false, limit: MAX_PER_WINDOW, remaining: 0, reset: (fresh[0] ?? now) + WINDOW_MS };
  }

  fresh.push(now);
  buckets.delete(key);
  buckets.set(key, fresh);

  while (buckets.size > MAX_MEMORY_BUCKETS) {
    const oldest = buckets.keys().next().value;
    if (oldest === undefined) break;
    buckets.delete(oldest);
  }

  return { success: true, limit: MAX_PER_WINDOW, remaining: MAX_PER_WINDOW - fresh.length, reset: now + WINDOW_MS };
}

/* --- Upstash sliding window ------------------------------------------------ */

let upstash: Ratelimit | null | undefined;

function getUpstash(): Ratelimit | null {
  if (upstash !== undefined) return upstash;

  try {
    const env = serverEnv();
    if (!isRateLimitConfigured(env) || !env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) {
      upstash = null;
      return upstash;
    }

    const redis = new Redis({
      url: env.UPSTASH_REDIS_REST_URL,
      token: env.UPSTASH_REDIS_REST_TOKEN,
    });

    upstash = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(MAX_PER_WINDOW, '10 m'),
      prefix: 'sr:contact:limit',
      analytics: false,
      timeout: 2000,
    });
  } catch (error) {
    console.error('[contact] rate limiter could not be initialised', {
      error: error instanceof Error ? error.name : 'unknown',
    });
    upstash = null;
  }

  return upstash;
}

/** Counts one contact-form attempt for this client IP. */
export async function rateLimitContact(ip: string): Promise<LimitResult> {
  const key = hashIp(ip);
  const limiter = getUpstash();

  if (limiter) {
    try {
      const result = await limiter.limit(key);
      return {
        success: result.success,
        limit: result.limit,
        remaining: Math.max(0, result.remaining),
        reset: result.reset,
      };
    } catch (error) {
      // Fail over to the in-memory limiter rather than fail open.
      console.error('[contact] rate limiter unavailable, using memory fallback', {
        error: error instanceof Error ? error.name : 'unknown',
      });
    }
  }

  return memoryLimit(key);
}
