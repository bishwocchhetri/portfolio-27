# Security checklist

This site is a static-ish marketing portfolio plus one state-changing endpoint
(`POST /api/contact`). The checklist below covers what is implemented, where it
lives, and what to verify again before and after deploying.

## Headers & transport

- [x] **Content-Security-Policy** — generated per request with a fresh nonce in
      `proxy.ts`. `script-src 'self' 'nonce-…' 'strict-dynamic'` plus
      `https://challenges.cloudflare.com` (Turnstile); `frame-src` limited to
      Turnstile; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`;
      `frame-ancestors 'none'`. Development adds the relaxations Next.js needs
      for HMR; production is strict. `upgrade-insecure-requests` is production
      only.
- [x] **Other headers** — HSTS (production), `X-Content-Type-Options: nosniff`,
      `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`,
      `Permissions-Policy` (camera, microphone, geolocation, payment, usb,
      interest-cohort are all off), `Cross-Origin-Opener-Policy: same-origin`.
      Defined in `next.config.ts` / `proxy.ts`.
- [x] **No inline scripts without a nonce** — the theme bootstrap script in
      `app/layout.tsx` and JSON-LD in `components/seo/JsonLd.tsx` receive the
      request nonce. JSON-LD escapes `<` so content strings cannot close the tag.
- [x] **No `dangerouslySetInnerHTML` with user input** — only the static theme
      string and the escaped JSON-LD above.
- [x] **No secrets in the bundle** — every secret is server-side and read
      through `lib/env.ts`. Only `NEXT_PUBLIC_*` values reach the browser, and
      those are the public site URL and Turnstile site key.

## Contact endpoint (`POST /api/contact`)

Layered defences, in order (`app/api/contact/route.ts`):

1. **Origin allowlist** — requests with an `Origin` header that does not match
   the site URL or the request host are rejected with `403`. Requests without an
   `Origin` header are allowed only if they look same-site (no cross-site
   `Sec-Fetch-Site`).
2. **JSON-only** — `Content-Type` must be `application/json`; anything else is
   `415`.
3. **Body size cap** — raw body over 12,000 bytes is rejected with `413` before
   parsing.
4. **Honeypot** — a filled hidden `company` field returns a silent `200` and
   sends nothing.
5. **Rate limit** — 5 requests per 10 minutes per hashed client IP using
   `@upstash/ratelimit` sliding window when Upstash env vars are present, with a
   bounded in-memory fallback for local development. Exceeded requests get `429`
   with `Retry-After`. IPs are hashed with SHA-256 + `RATE_LIMIT_SALT` (never
   stored raw in logs).
6. **Schema validation** — Zod (`lib/validation.ts`) validates name, email,
   subject, message (length bounds, control characters stripped, polite
   whitespace normalisation). Failures return `422` with per-field messages.
7. **Turnstile verification** — `siteverify` is called server-side
   (`lib/turnstile.ts`). In production a missing secret or failed check fails
   closed (`400 verification_failed`).
8. **Email delivery** — Resend (`lib/mail.ts`) with plain-text body, `reply_to`
   set to the visitor, sender fixed to `CONTACT_FROM_EMAIL`. Missing config
   produces a generic `delivery_failed` error. Development without keys logs a
   dry-run summary to the server console.
9. **Responses** — generic error messages to the client, detailed logs only on
   the server, `Cache-Control: no-store` on every API response, `runtime =
   'nodejs'`, `dynamic = 'force-dynamic'`.

## Dependencies & supply chain

- [x] All dependencies pinned to exact versions in `package.json`
      (`package-lock.json` included).
- [x] `npm audit` / `npm run audit` — 0 known vulnerabilities at time of build.
- [x] `next` kept current (16.5.3) and only `sharp` + `@next/swc-wasm-nodejs`
      in devDependencies beyond tooling.
- [x] `.env*` files are git-ignored; `.env.example` contains empty values only.
- [x] Server-side modules import from `lib/env.ts`, so a missing or malformed
      variable fails loudly on the server without leaking values to clients.

## Privacy

- No analytics, no tracking pixels, no third-party fonts or CDNs at runtime
  (fonts are self-hosted; Turnstile loads only on the contact section when a
  site key is configured).
- Contact submissions contain only what the visitor types; they are emailed to
  `CONTACT_TO_EMAIL` and not stored in a database.
- Rate-limit keys are hashed IPs; raw IPs are not persisted.

## Before publishing — deployment checklist

- [ ] Rotate any keys that were ever pasted into chat, issues, or commits.
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the real HTTPS origin (no trailing slash).
- [ ] Set Resend, Turnstile and Upstash variables in Vercel (Production and
      Preview). Confirm `TURNSTILE_SECRET_KEY` is present — production fails
      closed without it.
- [ ] Verify the sending domain in Resend; keep `CONTACT_FROM_EMAIL` on that
      domain.
- [ ] Add the production domain in the Turnstile dashboard; keep `localhost`
      for local testing.
- [ ] Confirm the security headers on the deployed URL:
      `curl -sI https://your-domain/ | grep -iE 'content-security-policy|strict-transport|x-content-type|x-frame|referrer-policy|permissions-policy|cross-origin'`.
- [ ] Test the contact endpoint cross-origin, non-JSON, oversize, honeypot,
      invalid, valid and rate-limited cases (see `TESTING.md`).
- [ ] Replace the placeholder email in `data/content.ts` if needed.
- [ ] Enable Vercel's deployment protection / DDoS protection as desired; keep
      dependencies updated (`npm audit`).

## Reporting

This is a personal site with no user accounts or stored data. If you find an
issue, email the address listed on the site rather than opening a public issue
with exploit details.
