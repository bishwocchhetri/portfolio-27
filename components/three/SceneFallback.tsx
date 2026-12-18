import { seeded } from '@/lib/utils';

const RINGS = [150, 235, 320, 405, 490];
const DOTS = Array.from({ length: 26 }, (_, index) => {
  const random = seeded(`scene-dot-${index}`);
  const angle = random() * Math.PI * 2;
  const radius = 120 + random() * 380;
  // Rounded to 3 decimals: trigonometric functions can differ by one ULP
  // between Node and the browser, which would otherwise trip hydration.
  const round = (value: number) => Math.round(value * 1000) / 1000;
  return {
    cx: round(400 + Math.cos(angle) * radius),
    cy: round(400 + Math.sin(angle) * radius * 0.94),
    r: round(0.9 + random() * 1.9),
    o: round(0.18 + random() * 0.55),
  };
});

/**
 * Static, zero-JS visual for the hero background.
 *
 * Always rendered underneath the WebGL layer (so it is what appears before the
 * canvas mounts), and it is the permanent background for touch-sized viewports
 * and reduced-motion visitors. Pure SVG + CSS gradients, no requests.
 */
export function SceneFallback() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute right-[-18%] top-1/2 aspect-square h-[min(96vh,880px)] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_50%_50%,var(--glow),transparent_64%)]"
      />
      <svg
        viewBox="0 0 800 800"
        aria-hidden="true"
        fill="none"
        className="absolute right-[-24%] top-1/2 hidden h-auto w-[min(78vw,860px)] -translate-y-1/2 text-accent sm:block"
      >
        <ellipse
          cx="400"
          cy="400"
          rx="372"
          ry="112"
          stroke="currentColor"
          strokeOpacity="0.34"
          strokeWidth="1"
          transform="rotate(-17 400 400)"
        />
        <ellipse
          cx="400"
          cy="400"
          rx="318"
          ry="86"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeDasharray="2 9"
          transform="rotate(-17 400 400)"
        />
        {RINGS.map((radius, index) => (
          <circle
            key={radius}
            cx="400"
            cy="400"
            r={radius}
            stroke="currentColor"
            strokeOpacity={0.2 - index * 0.03}
            strokeWidth="1"
            strokeDasharray={`${520 - index * 70} ${1600 - index * 70}`}
            transform={`rotate(${index * 52 + 20} 400 400)`}
          />
        ))}
        {DOTS.map((dot, index) => (
          <circle
            key={index}
            cx={dot.cx}
            cy={dot.cy}
            r={dot.r}
            fill="currentColor"
            fillOpacity={dot.o}
          />
        ))}
        <circle cx="400" cy="400" r="8" fill="currentColor" fillOpacity="0.9" />
      </svg>
      {/* Vignette keeps the headline readable wherever the art sits underneath. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(115%_85%_at_76%_38%,transparent_0%,var(--bg)_78%)]"
      />
    </div>
  );
}
