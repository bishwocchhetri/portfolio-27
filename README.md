# Signal Room — Bishwojit Chhetri portfolio

A production-ready personal portfolio for **Bishwojit Chhetri** — final-year BTech Computer Science student from Nepal, working at the intersection of code, data and capital (data science, ML, backend engineering and NEPSE market analysis). Built with Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict), Tailwind CSS v4, Framer Motion, GSAP + ScrollTrigger, Three.js (React Three Fiber + drei) and Lenis.

The visual direction is **Signal Room**: warm paper light theme and near-black dark theme, one acid-green accent, editorial serif display type (Instrument Serif) against Geist Mono labels, a live WebGL hero, a pinned horizontal project gallery, and a validated contact form.

---

## What's included

| Area | Details |
| --- | --- |
| Layout | Fixed header with live Nepal (KTM) clock, theme toggle, sound toggle (off by default), mobile dialog menu, footer, scroll progress bar, skip link, back-to-top |
| Hero | Three.js particle/field scene with mouse-reactive camera, theme palette, `prefers-reduced-motion` + mobile/missing-WebGL SVG fallback, kinetic split heading, server-rendered intro paragraph |
| Preloader | Counter + curtain wipe on the landing page only; skipped on reduced motion, repeat views in the same session, and case-study pages |
| Work | 4 project cards in a pinned horizontal-scroll gallery (GSAP ScrollTrigger, ≥1024px), 3D tilt cards with hover reveal, vertical stack fallback on touch/mobile/reduced motion, generated poster art |
| Case studies | `/work/[slug]` pages with metrics, stack, numbered sections, next-project link, per-page metadata and OG tags |
| Stack | Pure-CSS orbital skill map (accessible list carries the same information), marquee ticker, grouped skills |
| About | Sticky narrative with split-text reveal, principles, experience/milestones timeline, education |
| Contact | Client + server validation (Zod), subject chips, honeypot, character counter, Cloudflare Turnstile (lazy loaded), animated success state, focus management |
| Extras | Custom magnetic blend-mode cursor, scroll progress, Konami code easter egg (per-session), sound effects via Web Audio (opt-in) |
| SEO & assets | Metadata, canonical URLs, `opengraph-image`, `icon.svg`, `sitemap.xml`, `robots.txt`, JSON-LD Person/WebSite/CreativeWork, per-project OG metadata |
| Security | Per-request nonce CSP (`proxy.ts`), HSTS, X-Content-Type-Options, X-Frame-Options, frame-ancestors, Referrer-Policy, Permissions-Policy, COOP, origin allowlist, JSON-only + 12 KB body limit, honeypot, rate limiting, Turnstile siteverify, generic client errors, server-side logging, `Cache-Control: no-store` on API responses. See [`SECURITY.md`](./SECURITY.md). |

---

## Requirements

- **Node.js 20.9+** (22 LTS recommended)
- **npm** 10+
- Optional accounts for the contact form: [Resend](https://resend.com), [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/), [Upstash Redis](https://upstash.com/redis) — the form works without them in local development (dry-run mode).

---

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Create your local env file (optional — all values can stay empty in local dev)
cp .env.example .env.local      # Windows PowerShell: Copy-Item .env.example .env.local

# 3. Start the dev server
npm run dev
```

Open <http://localhost:3000>.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint with zero warnings allowed |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run posters` | Regenerate the project covers in `public/work/` and `data/posters.ts` — real screenshots from `scripts/shots/` are framed when present, otherwise generative art |
| `npm run audit` | `npm audit --omit=dev` |

---

## Environment variables

Copy `.env.example` to `.env.local` and fill in what you need. Nothing is required to browse the site locally.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin, no trailing slash (e.g. `https://yourdomain.com`). Used for metadata, sitemap, canonical URLs, OG images and the contact route's origin allowlist. Default `http://localhost:3000`. |
| `RESEND_API_KEY` | Resend API key (server only). |
| `CONTACT_FROM_EMAIL` | Verified Resend sender, e.g. `Portfolio <hello@yourdomain.com>`. |
| `CONTACT_TO_EMAIL` | Where enquiries are delivered. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key. When empty the widget is not rendered and the server skips verification in development. |
| `TURNSTILE_SECRET_KEY` | Turnstile server secret. **Required in production** — verification fails closed without it. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis for distributed rate limiting (5 requests / 10 minutes per client). Without them, a bounded in-memory limiter is used (dev/single instance only). |
| `RATE_LIMIT_SALT` | Optional salt mixed into the SHA-256 hash of the client IP before it is used as a rate-limit key. Falls back to a value derived from `TURNSTILE_SECRET_KEY`. |

### Contact form behaviour by environment

| Environment | Email | Turnstile | Rate limit |
| --- | --- | --- | --- |
| Development, no env | Dry run — validated payload is logged to the server console | Skipped when site/secret keys are empty | In-memory fallback |
| Production | Sent via Resend; missing config returns a generic `delivery_failed` | **Required**, fails closed if secret missing | Upstash (or in-memory fallback if not configured) |

The API route is `POST /api/contact` (`app/api/contact/route.ts`). It rejects cross-origin requests (403), non-JSON bodies (415), bodies over 12,000 bytes (413), honeypot hits (silent 200), invalid payloads (422 with per-field messages), failed verification (400) and over-limit clients (429 with `Retry-After`). All responses carry `Cache-Control: no-store`.

---

## Project structure

```
app/
  layout.tsx            Root layout: fonts, metadata/viewport, nonce read, theme script, providers
  page.tsx              Home: Hero → Work → Skills → About → Contact
  work/[slug]/page.tsx  Project case-study route (static params)
  api/contact/route.ts  Contact form handler
  opengraph-image.tsx   Generated OG image (name, kinetic lines, role, location)
  icon.svg, robots.ts, sitemap.ts, not-found.tsx, error.tsx, globals.css
  fonts/                Instrument Serif (local woff2)
components/
  layout/               Header, Footer, Preloader, CustomCursor, ScrollProgress, KonamiEasterEgg, BackToTop
  providers/            ThemeProvider, SoundProvider, SmoothScroll, AppShell
  sections/             Hero, Work, ProjectCard, Skills, About, Contact
  seo/                  JsonLd
  three/                HeroScene (R3F), HeroVisual, SceneFallback
  ui/                   Button, Magnetic, SplitText, Reveal, TiltCard, Marquee, Tag, Poster, Field, SectionHeading, LocalTime, icons
data/
  content.ts            ALL site copy (profile, projects, skills, experience, education, contact, nav, SEO)
  posters.ts            Generated poster placeholder map (do not edit by hand)
hooks/                  useLocalTime, useMediaQuery, usePrefersReducedMotion
lib/
  env.ts, validation.ts, rate-limit.ts, turnstile.ts, mail.ts, seo.ts, theme-store.ts, scroll-lock.ts, utils.ts, audio.ts, gsap.ts
proxy.ts                Per-request nonce Content-Security-Policy (Next.js "proxy", successor to middleware.ts)
next.config.ts          Security headers, image config, package import optimization
scripts/
  generate-posters.mjs  Renders generative posters to public/work/ and data/posters.ts
public/
  work/                 Project poster PNGs (nepse-signal, jerzy-wears, sewa-tracker)
SECURITY.md             Threat model, implemented controls, pre-deploy checklist
TESTING.md              Automated gate, manual QA matrix, contact API test table
```

---

## Customising content

All copy lives in **`data/content.ts`**, typed by **`types/content.ts`**:

- **Identity** — `name`, `monogram`, `role`, `location`, `cityCode` (clock label, e.g. `KTM`), `countryCode` (ISO alpha-2 for JSON-LD, e.g. `NP`), `timeZone` (IANA), `email`, `availability`
- **Navigation & links** — `nav`, `socials`, `seo` (`title`, `description`, `keywords`)
- **Hero** — `hero.eyebrow`, `hero.lines` (three kinetic lines, each short), `hero.intro`, `hero.primaryCta`, `hero.secondaryCta`, `hero.coords` (decorative HUD coordinates)
- **Section headers** — `sectionCopy.work` and `sectionCopy.stack` (`label`, `title`, `note`)
- **Stack** — `marquee` (ticker words) and `skills` (groups with `title`, `note`, `items`)
- **Journey** — `experience` (milestones) and `education` entries; headings come from `about.experienceHeading` / `about.educationHeading`
- **About** — `about.heading`, `about.paragraphs`, `about.principles`
- **Projects** — each entry has `slug`, `index`, `title`, `tagline`, `summary`, `year`, `role`, `duration`, `status` (`Live | Shipped | Ongoing | Archived`), `stack`, optional `liveUrl` / `repoUrl`, `poster`, `accent`, `metrics` (`value` + `label`, exactly three works best), and `sections` (three `{ heading, body }` blocks: problem, approach, outcome)
- **Contact** — `contact.eyebrow`, `heading`, `blurb`, `responseTime`, `subjects`; footer copy in `footer`

After changing projects:

1. Drop a real screenshot at `scripts/shots/<slug>.png` to get a framed browser-window cover, or adjust the matching entry in `scripts/generate-posters.mjs` (`slug`, `accent`, `motif`, `seed`) for generative art — then run `npm run posters` (this also refreshes blur placeholders).
2. Keep `poster` paths and `accent` colours in sync with `data/content.ts`.
3. Check `about`, `experience`, `education` and `contact` text still references your real background.

> **Note:** `email` is currently `bishowmc@email.com` (taken from the previous portfolio). Replace it with your real address and update the same value wherever you use it.

Design tokens (colors, accent, fonts, spacing) are defined in `app/globals.css` under `@theme` and `:root` / `.dark`. Fonts: Instrument Serif is loaded locally from `app/fonts/`; Geist Sans/Mono come from the `geist` package.

---

## Deploying to Vercel

1. Push this folder to a Git repository (GitHub/GitLab/Bitbucket).
2. In Vercel, **Add New → Project** and import the repository. Framework preset: **Next.js**. No build settings need changing.
3. Add the environment variables from the table above under **Settings → Environment Variables** (Production and Preview):
   - `NEXT_PUBLIC_SITE_URL` = `https://yourdomain.com`
   - `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`
   - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
   - `RATE_LIMIT_SALT` (optional but recommended)
4. Deploy. `proxy.ts` applies the nonce CSP on every page request; `next.config.ts` adds HSTS and the other security headers. `upgrade-insecure-requests` is only added when `NODE_ENV=production`.
5. Point your domain at the project in Vercel and update `NEXT_PUBLIC_SITE_URL` if it changed, then redeploy so metadata, sitemap and canonical URLs match.

Notes:
- Turnstile site keys are domain-bound. Add your production domain in the Cloudflare Turnstile dashboard, and keep `localhost` as an allowed hostname for local testing.
- Verify your sending domain in Resend and use a sender on that domain for `CONTACT_FROM_EMAIL`.
- The contact route runs on the Node.js runtime and is always dynamic.
- Run through [`SECURITY.md`](./SECURITY.md) and [`TESTING.md`](./TESTING.md) before going live.

---

## Local production check

```bash
npm run typecheck && npm run lint && npm run build
npm start            # http://localhost:3000
```

In production mode without Turnstile keys the contact API intentionally returns `verification_failed` (fail closed). Configure Turnstile (test keys from Cloudflare work) to exercise the full flow locally.

---

## Troubleshooting

### "Failed to load SWC binary" / `@next/swc-win32-x64-msvc` blocked on Windows

Some managed Windows machines block the native SWC `.node` binary via App Control policy. Next.js falls back to WebAssembly automatically: on first run it downloads `@next/swc-wasm-nodejs` into `node_modules/next/wasm/@next/swc-wasm-nodejs`. If your network cannot download it, the package is already listed in `devDependencies`; copy its files manually:

```powershell
New-Item -ItemType Directory -Force node_modules\next\wasm\@next\swc-wasm-nodejs | Out-Null
Copy-Item node_modules\@next\swc-wasm-nodejs\* node_modules\next\wasm\@next\swc-wasm-nodejs -Recurse -Force
```

`next build` / `next dev` prints a harmless warning before using the WASM fallback. On an unrestricted machine the native binary is used and this step is unnecessary.

### `EPERM: operation not permitted, unlink .next\...` on Windows

A previous dev/prod server is still holding files in `.next`. Stop every Node server for this project (check ports 3000/3100), delete `.next`, then rebuild:

```powershell
Get-NetTCPConnection -State Listen | Where-Object { $_.LocalPort -in 3000,3100 } | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
Remove-Item .next -Recurse -Force
npm run build
```

### Hydration mismatch warning in development

The SVG hero fallback rounds generated coordinates to three decimals so server (Node) and browser trigonometry agree. Reduced-motion checks use `usePrefersReducedMotion` (`useSyncExternalStore`) rather than Framer's `useReducedMotion`, whose client-only value caused hydration error #418 in production with reduced motion on. If you add server-rendered random/time-dependent markup, follow a similar external-store or rounding pattern.

### Lint: synchronous `setState` inside `useEffect`

The project runs React Compiler lint rules from `eslint-config-next`. Avoid calling `setState` synchronously in an effect body — use event callbacks, callback refs, or external stores (`useSyncExternalStore`) as the existing code does.

---

## Accessibility & performance

- Respects `prefers-reduced-motion`: no preloader, no Lenis smoothing, no pinned gallery, no orbit rotation, static hero fallback instead of WebGL animation, no page transition.
- Mobile and no-WebGL devices get the lightweight SVG hero scene.
- Skip link to `#main`, visible `:focus-visible` rings, keyboard-operable menu (Escape to close, focus restored), focus moved to form errors and to the success heading, `role="alert"`/`role="status"` announcements.
- Semantic lists and definition lists (`<dl>` only wraps direct `<dt>`/`<dd>` groups), labelled links whose accessible names contain their visible text.
- Responsive from 320px to 4K; the orbit map and horizontal gallery are clipped without inflating scroll width; hero canvas pauses when off-screen or the tab is hidden.
- Local fonts, `next/image` with blur placeholders and `fetchPriority="high"` on LCP posters (`preload` API in Next 16), dynamically imported hero scene, `optimizePackageImports`.
- The hero intro paragraph is plain server-rendered text, so the largest above-the-fold paint is never gated on hydration or the preloader.

---

## License

Personal project — content and identity belong to Bishwojit Chhetri. Code may be reused as a starting point; replace the content in `data/content.ts` before publishing.
