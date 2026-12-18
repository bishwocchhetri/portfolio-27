# Testing checklist

Run through this list before publishing a content change or deploying. The
automated gate is at the top; the manual passes below cover the things a build
cannot see.

## Automated gate

```bash
npm run typecheck      # tsc --noEmit
npm run lint           # eslint . --max-warnings=0
npm run build          # production build
npm run audit          # npm audit --omit=dev
```

All four must exit 0. Then start the production server locally and smoke-test:

```bash
npm run build
npm start              # http://localhost:3000 (or PORT=3100 npm start)
```

## Content & routes

- [ ] `/` renders Hero → Work → Stack → About → Contact → Footer.
- [ ] Every project card opens `/work/<slug>`; the case study shows title,
      tagline, summary, year/role/duration/status, stack, three outcome metrics,
      three narrative sections and a working "Next project" link.
- [ ] `/work/does-not-exist` returns the styled 404 page.
- [ ] All header/footer anchors scroll to the right section on the home page;
      from a case study, "All work" returns to `/#work`.
- [ ] Social links open the correct profiles in a new tab with
      `rel="noopener noreferrer"`.
- [ ] Footer email uses `mailto:`; the local clock ticks in `Asia/Kathmandu`.
- [ ] View source / DevTools: title, meta description, canonical, OG/Twitter
      tags, JSON-LD `Person` + `WebSite` + `CreativeWork` present and valid.
- [ ] `/sitemap.xml`, `/robots.txt`, `/icon.svg`, `/opengraph-image` respond
      200; `/opengraph-image` shows the name, kinetic lines and role.

## Responsive (320px → 4K)

Test at **320, 375, 390, 768, 1024, 1280, 1440, 1920, 3840** widths.

- [ ] No horizontal scrollbar at any width (`document.documentElement.scrollWidth
      <= window.innerWidth`). Known failure mode: animated/transformed elements
      inflating scroll width — the page uses `overflow-x: clip` and zero-size
      orbit anchors, keep it that way.
- [ ] At 320–390: header shows monogram, theme, sound and menu buttons; no
      clipping. Hero heading fits without overflow; intro paragraph readable.
- [ ] Mobile menu: opens as a full-screen dialog, first link receives focus,
      body scroll is locked, Escape closes it and returns focus to the menu
      button, choosing a link scrolls to the section and closes the menu.
- [ ] At ≥1024 with motion allowed: Work pins and scrolls horizontally; counter
      goes 01 → 02 → 03 → 04 and progress bar tracks scroll. At <1024 or with
      reduced motion: cards stack vertically, no pinning.
- [ ] Project posters keep their 4:5 aspect and never overflow their cards.
- [ ] About timeline and education stack cleanly; long words wrap.

## Themes

- [ ] Dark is the default on first visit; the toggle switches to light and back.
- [ ] The choice persists across reloads and is applied before first paint (no
      flash of the wrong theme).
- [ ] Both themes keep text, muted text, accent buttons, tags, form fields,
      error text and focus rings legible (WCAG AA contrast).
- [ ] After switching, the hero scene, orbit chips and poster tints pick up the
      new palette without a reload.

## Browsers & devices

Check **Chrome, Firefox, Safari (macOS/iOS), Edge** and **Android Chrome**:

- [ ] Layout, fonts and animations behave the same; no console errors.
- [ ] iOS Safari: `100svh` hero, sticky header, smooth scroll not broken,
      no rubber-band horizontal drift.
- [ ] Firefox: `backdrop-filter`, `writing-mode`, `mix-blend-mode` cursor
      labels and `overflow: clip` render as intended.
- [ ] Touch devices: tilt and magnetic hover effects are inert; tap targets
      are at least 44px; the custom cursor is not shown.
- [ ] Keyboard only: skip link is the first focus stop; every link/button is
      reachable in a logical order with a visible focus ring; the contact form
      can be completed and submitted without a mouse; Escape closes the menu.

## Motion & reduced motion

- [ ] First visit to `/`: preloader counts to 100 and lifts; hero headline
      rises; supporting content resolves as the curtain lifts.
- [ ] Repeat visit in the same session (new tab/reload): intro is skipped.
- [ ] Direct visit to a case study: no intro overlay; content is immediately
      visible.
- [ ] OS "reduce motion" enabled: no preloader, no smooth-scroll hijack, no
      pinned gallery, no orbit rotation, static hero fallback instead of
      animated WebGL, page transitions disabled.
- [ ] Mobile (<768px) and browsers without WebGL: lightweight SVG hero scene
      renders with no console errors; desktop with WebGL loads the 3D scene
      after idle and pauses it when the tab is hidden or the hero is off-screen.

## Contact form

Local development without keys (dry-run):

- [ ] Submitting an empty form shows inline messages and focuses the first
      invalid field; errors have `role="alert"`.
- [ ] Invalid email is rejected client-side; character counter appears on the
      message field and stops at the limit.
- [ ] Subject chips are keyboard-selectable (arrow keys / space) and a chip is
      required.
- [ ] A valid submission shows the success heading, which receives focus, and
      "Send another message" resets the form.
- [ ] Check the server console for the dry-run log line.

Production behaviour (with Turnstile test keys, `npm run build && npm start`):

- [ ] Turnstile widget loads only when the contact section nears the viewport.
- [ ] Valid form + completed Turnstile → success state; email delivered via
      Resend (or dry-run if Resend keys are intentionally omitted).
- [ ] Submitting without the Turnstile token → generic failure message.
- [ ] Six rapid submissions → sixth returns "too many requests" with the
      retry-after window; check the message shown in the form.
- [ ] Server returns `Cache-Control: no-store` on success and error responses.

API checks against `http://localhost:3000/api/contact` (replace origin/flags):

| Case | Expected |
| --- | --- |
| `Origin: https://evil.example` | `403` |
| `Content-Type: text/plain` | `415` |
| Body > 12 KB | `413` |
| Malformed JSON | `400` |
| Honeypot `company` filled | `200`, nothing sent |
| Invalid fields | `422` with `fields` |
| Valid payload, no Turnstile token | `400 verification_failed` in production |
| Same IP six times | `429` + `Retry-After: 600` |

In production without `TURNSTILE_SECRET_KEY`, every submission must fail closed.

## Slow network & performance

Throttle to **Slow 4G + 4× CPU** in DevTools (and try offline after load):

- [ ] Page is usable before all JS loads: hero text is readable, preloader is
      lightweight, no long blank screens.
- [ ] The site still responds on a slow connection; poster blur placeholders
      show while images load.
- [ ] Lighthouse (Chrome, mobile and desktop) — record scores for `/` and one
      case study. Desktop should be 95+ across Performance, Accessibility,
      Best Practices and SEO; Accessibility/SEO 100 on both. Mobile LCP,
      CLS and TBT are the metrics to watch; `next/image` sizes and the plain
      server-rendered hero paragraph are what keep them healthy.
- [ ] `npm run build` first-load JS per route should stay flat after adding
      dependencies (check the build output).

## Easter eggs & extras

- [ ] Sound is off by default and only starts after clicking the sound button.
- [ ] Konami code (↑↑↓↓←→←→BA) switches the accent to magenta for the session;
      Escape (or a second code / session end) restores it.
- [ ] Scroll progress bar tracks the page; back-to-top returns to `#top`.
- [ ] After long interaction (open/close menu, scroll to bottom, play intro)
      there are no growths in listeners or timers in DevTools performance
      monitor.
