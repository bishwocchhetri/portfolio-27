'use client';

import type { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { SoundProvider } from '@/components/providers/SoundProvider';
import { SmoothScroll } from '@/components/providers/SmoothScroll';
import { PreloaderProvider } from '@/components/layout/Preloader';
import { CustomCursor } from '@/components/layout/CustomCursor';
import { ScrollProgress } from '@/components/layout/ScrollProgress';
import { KonamiEasterEgg } from '@/components/layout/KonamiEasterEgg';

type AppShellProps = {
  name: string;
  monogram: string;
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
};

/**
 * Client-side chrome around the server-rendered page:
 * theme → sound → smooth scroll → preloader → overlays → header / page / footer.
 *
 * `MotionConfig reducedMotion="user"` makes every Framer Motion component
 * honour the OS setting; GSAP and the 3D scene check it explicitly.
 */
export function AppShell({ name, monogram, header, footer, children }: AppShellProps) {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <SoundProvider>
          <SmoothScroll>
            <PreloaderProvider name={name} monogram={monogram}>
              <ScrollProgress />
              <CustomCursor />
              {header}
              {children}
              {footer}
              <KonamiEasterEgg />
            </PreloaderProvider>
          </SmoothScroll>
        </SoundProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
