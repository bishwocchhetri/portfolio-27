'use client';

/**
 * GSAP + ScrollTrigger, registered once on the client.
 *
 * Every consumer must clean up in the same effect that creates its triggers:
 *   const ctx = gsap.context(() => { ... }, ref);
 *   return () => ctx.revert();
 * `ctx.revert()` kills tweens, triggers and inline styles in one call.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });
}

export { gsap, ScrollTrigger };
