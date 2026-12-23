'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSmoothScroll } from '@/components/providers/SmoothScroll';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useSound } from '@/components/providers/SoundProvider';
import { useLocalTime } from '@/hooks/useLocalTime';
import { setScrollLocked } from '@/lib/scroll-lock';
import { cn } from '@/lib/utils';
import type { NavItem, Social } from '@/types/content';
import {
  ArrowUpRightIcon,
  CloseIcon,
  DownloadIcon,
  MenuIcon,
  MoonIcon,
  SunIcon,
  VolumeIcon,
  VolumeOffIcon,
} from '@/components/ui/icons';

type HeaderProps = {
  name: string;
  monogram: string;
  role: string;
  cityCode: string;
  nav: NavItem[];
  socials: Social[];
  email: string;
  timeZone: string;
  resumeUrl?: string;
};

const iconButton =
  'grid h-10 w-10 place-items-center rounded-full border border-line text-fg transition-colors duration-300 hover:border-accent hover:text-accent';

const menuList: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.055, delayChildren: 0.14 } },
};

const menuItem: Variants = {
  hidden: { y: 34, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
};

export function Header({ name, monogram, role, cityCode, nav, socials, email, timeZone, resumeUrl }: HeaderProps) {
  const { scrollTo } = useSmoothScroll();
  // Home anchors scroll in place; from a project page they navigate home first.
  const onHome = usePathname() === '/';
  const anchorHref = (hash: string) => (onHome ? hash : `/${hash}`);
  const { theme, toggle: toggleTheme } = useTheme();
  const { enabled: soundOn, supported: soundSupported, toggle: toggleSound } = useSound();
  const { time } = useLocalTime(timeZone);

  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Header background once the page leaves the top.
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 24);
        frame = 0;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  // Highlight the nav item for the section currently crossing mid-viewport.
  useEffect(() => {
    const sections = nav
      .map((item) => document.getElementById(item.href.slice(1)))
      .filter((node): node is HTMLElement => node !== null);
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        }
      },
      { rootMargin: '-42% 0px -52% 0px', threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [nav]);

  // Lock scroll while the mobile menu is open, close on Escape, restore focus.
  useEffect(() => {
    setScrollLocked(open);
    if (!open) return;

    const focusTimer = window.setTimeout(() => {
      menuRef.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
    }, 90);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButtonRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      setScrollLocked(false);
    };
  }, [open]);

  const handleAnchor = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, href: string) => {
      if (!onHome) return;
      event.preventDefault();
      setOpen(false);
      scrollTo(href);
    },
    [onHome, scrollTo],
  );

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-[60] border-b transition-[background-color,border-color] duration-500',
          scrolled || open
            ? 'border-line bg-bg/80 backdrop-blur-xl'
            : 'border-transparent bg-transparent',
        )}
      >
        <div className="container-page flex h-[72px] items-center justify-between gap-4">
          <Link
            href={onHome ? '#top' : '/'}
            onClick={(event) => handleAnchor(event, '#top')}
            aria-label={`${monogram} ${name} ${role} — back to top`}
            className="flex shrink-0 items-center gap-3 rounded-sm"
          >
            <span className="grid h-9 w-9 place-items-center rounded-[4px] bg-accent font-mono text-[0.68rem] font-semibold tracking-[0.08em] text-accent-ink">
              {monogram}
            </span>
            <span className="hidden flex-col leading-none sm:flex">
              <span className="text-sm font-medium tracking-tight text-fg">{name}</span>
              <span className="label mt-1.5 text-[0.58rem] tracking-[0.14em]">{role}</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={anchorHref(item.href)}
                    onClick={(event) => handleAnchor(event, item.href)}
                    aria-current={active === item.href ? 'location' : undefined}
                    className="flex items-baseline gap-1.5 rounded-full px-4 py-2 font-mono text-2xs uppercase tracking-[0.16em] text-muted transition-colors duration-300 hover:text-fg aria-[current=location]:text-fg"
                  >
                    <span className="text-[0.6rem] text-accent">{item.index}</span>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="mr-2 hidden items-center gap-2 font-mono text-2xs uppercase tracking-[0.16em] text-muted xl:flex"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse-soft" />
              {cityCode}
              <span className="tabular text-fg">{time ?? '--:--:--'}</span>
            </span>

            {resumeUrl ? (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden h-10 items-center gap-2 rounded-full border border-line px-4 font-mono text-2xs uppercase tracking-[0.16em] text-fg transition-colors duration-300 hover:border-accent hover:text-accent md:inline-flex"
              >
                <DownloadIcon className="h-4 w-4" />
                Résumé
              </a>
            ) : null}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className={iconButton}
            >
              <SunIcon className="hidden h-[18px] w-[18px] dark:block" />
              <MoonIcon className="h-[18px] w-[18px] dark:hidden" />
            </button>

            {soundSupported ? (
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={soundOn}
                aria-label={soundOn ? 'Turn interface sound off' : 'Turn interface sound on'}
                className={cn(iconButton, soundOn && 'border-accent text-accent')}
              >
                {soundOn ? (
                  <VolumeIcon className="h-[18px] w-[18px]" />
                ) : (
                  <VolumeOffIcon className="h-[18px] w-[18px]" />
                )}
              </button>
            ) : null}

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className={cn(iconButton, 'lg:hidden')}
            >
              {open ? (
                <CloseIcon className="h-[18px] w-[18px]" />
              ) : (
                <MenuIcon className="h-[18px] w-[18px]" />
              )}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="mobile-menu"
            id="mobile-menu"
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[55] flex flex-col overflow-y-auto bg-bg px-gutter pb-10 pt-28 lg:hidden"
          >
            <motion.nav
              aria-label="Mobile"
              variants={menuList}
              initial="hidden"
              animate="show"
              className="flex flex-1 flex-col justify-center"
            >
              <ul className="border-t border-line">
                {nav.map((item) => (
                  <motion.li key={item.href} variants={menuItem} className="border-b border-line">
                    <Link
                      href={anchorHref(item.href)}
                      onClick={(event) => handleAnchor(event, item.href)}
                      className="group flex items-baseline gap-4 py-5"
                    >
                      <span className="label text-accent">{item.index}</span>
                      <span className="display text-5xl leading-none tracking-[-0.02em] text-fg transition-colors duration-300 group-hover:text-accent sm:text-6xl">
                        {item.label}
                      </span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </motion.nav>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="mt-10 flex flex-col gap-4 border-t border-line pt-6"
            >
              <a
                href={`mailto:${email}`}
                className="font-mono text-xs uppercase tracking-[0.14em] text-fg transition-colors hover:text-accent"
              >
                {email}
              </a>
              {resumeUrl ? (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-fg transition-colors hover:text-accent"
                >
                  <DownloadIcon className="h-4 w-4" />
                  Résumé
                </a>
              ) : null}
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {socials.map((social) => (
                  <li key={social.href}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.14em] text-muted transition-colors hover:text-accent"
                    >
                      {social.label}
                      <ArrowUpRightIcon className="h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
