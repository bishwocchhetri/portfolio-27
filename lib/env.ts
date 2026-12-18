import { z } from 'zod';

/**
 * Server-only environment access.
 *
 * Parsing is lazy: it happens on the first request that needs it, never at
 * module-evaluation time during a build, so a missing secret cannot break
 * `next build` — it fails loudly at the moment it would actually be used.
 *
 * Never import this file from a client component.
 */

const optionalString = z.string().trim().min(1).optional();

const envSchema = z.object({
  RESEND_API_KEY: optionalString,
  CONTACT_FROM_EMAIL: optionalString,
  CONTACT_TO_EMAIL: optionalString,
  TURNSTILE_SECRET_KEY: optionalString,
  UPSTASH_REDIS_REST_URL: optionalString,
  UPSTASH_REDIS_REST_TOKEN: optionalString,
  RATE_LIMIT_SALT: optionalString,
  NEXT_PUBLIC_SITE_URL: optionalString,
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
});

export type ServerEnv = z.infer<typeof envSchema>;

let cached: ServerEnv | null = null;

export function serverEnv(): ServerEnv {
  if (cached) return cached;

  const parsed = envSchema.safeParse({
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    CONTACT_FROM_EMAIL: process.env.CONTACT_FROM_EMAIL,
    CONTACT_TO_EMAIL: process.env.CONTACT_TO_EMAIL,
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
    RATE_LIMIT_SALT: process.env.RATE_LIMIT_SALT,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NODE_ENV: process.env.NODE_ENV,
  });

  if (!parsed.success) {
    // Never echo values — only the names of malformed variables.
    const fields = Object.keys(parsed.error.flatten().fieldErrors).join(', ');
    throw new Error(`Invalid environment configuration: ${fields}`);
  }

  cached = parsed.data;
  return cached;
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}

/** True when mail delivery has enough configuration to actually send. */
export function canSendMail(env: ServerEnv): boolean {
  return Boolean(env.RESEND_API_KEY && env.CONTACT_FROM_EMAIL && env.CONTACT_TO_EMAIL);
}

export function isTurnstileConfigured(env: ServerEnv): boolean {
  return Boolean(env.TURNSTILE_SECRET_KEY);
}

export function isRateLimitConfigured(env: ServerEnv): boolean {
  return Boolean(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN);
}
