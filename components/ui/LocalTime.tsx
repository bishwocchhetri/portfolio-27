'use client';

import { useLocalTime } from '@/hooks/useLocalTime';

/** Hydration-safe live clock. Renders a stable placeholder before mount. */
export function LocalTime({ timeZone }: { timeZone: string }) {
  const { time } = useLocalTime(timeZone);
  return (
    <span className="tabular font-mono text-xs tracking-[0.08em] text-fg">
      {time ?? '--:--:--'}
    </span>
  );
}
