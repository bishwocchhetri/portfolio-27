import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

/**
 * Generates the project posters in /public/work and the blur placeholders used
 * by next/image. Run with `npm run posters` after editing project slugs.
 *
 * If a real screenshot of the project exists in /scripts/shots/<slug>.png it is
 * composed into a framed browser-window cover; otherwise the cover is generated
 * from vector geometry (no fonts, no stock art, no network), so output stays
 * deterministic and the files stay small.
 */

const W = 1200;
const H = 1600;
const OUT_DIR = path.join(process.cwd(), 'public', 'work');
const SHOTS_DIR = path.join(process.cwd(), 'scripts', 'shots');
const DATA_FILE = path.join(process.cwd(), 'data', 'posters.ts');

/** Screenshot window geometry inside the 1200×1600 cover. */
const WIN = { x: 80, y: 330, w: 1040, bar: 44, pad: 8 };
const SHOT_W = WIN.w - WIN.pad * 2;
const SHOT_H = Math.round(SHOT_W / 1.6);
const SHOT_X = WIN.x + WIN.pad;
const SHOT_Y = WIN.y + WIN.bar + WIN.pad;

/** Deterministic PRNG so regenerating never produces a different image. */
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

const round = (n) => Math.round(n * 100) / 100;

function rings(rand, accent) {
  let out = '';
  for (let i = 0; i < 26; i += 1) {
    const r = 90 + i * 46 + rand() * 14;
    const dash = 900 - i * 24;
    out += `<circle cx="600" cy="640" r="${round(r)}" fill="none" stroke="${accent}" stroke-opacity="${round(
      0.12 + i * 0.03,
    )}" stroke-width="${i % 5 === 0 ? 2.6 : 1.2}" stroke-dasharray="${round(dash)} ${round(
      1400 - dash,
    )}" transform="rotate(${round(i * 9)} 600 640)"/>`;
  }
  out += `<circle cx="600" cy="640" r="118" fill="${accent}" fill-opacity="0.09"/>`;
  out += `<circle cx="600" cy="640" r="58" fill="${accent}" fill-opacity="0.14"/>`;
  out += `<circle cx="600" cy="640" r="8" fill="${accent}" fill-opacity="0.9"/>`;
  for (let i = 0; i < 220; i += 1) {
    const a = rand() * Math.PI * 2;
    const d = 120 + rand() * 760;
    const x = 600 + Math.cos(a) * d;
    const y = 640 + Math.sin(a) * d * 0.82;
    out += `<circle cx="${round(x)}" cy="${round(y)}" r="${round(0.9 + rand() * 2.4)}" fill="${accent}" fill-opacity="${round(
      0.15 + rand() * 0.5,
    )}"/>`;
  }
  return out;
}

function waveform(rand, accent) {
  let out = '';
  for (let i = 0; i < 84; i += 1) {
    const x = 90 + i * 12.4;
    const h = 40 + Math.abs(Math.sin(i * 0.42)) * 300 * (0.35 + rand() * 0.9);
    out += `<rect x="${round(x)}" y="${round(760 - h / 2)}" width="4" height="${round(
      h,
    )}" rx="2" fill="${accent}" fill-opacity="${round(0.12 + (i % 7) * 0.09)}"/>`;
  }
  for (let i = 0; i < 9; i += 1) {
    out += `<line x1="90" y1="${round(280 + i * 118)}" x2="1110" y2="${round(
      280 + i * 118,
    )}" stroke="${accent}" stroke-opacity="0.08" stroke-width="1"/>`;
  }
  out += `<circle cx="600" cy="760" r="330" stroke="${accent}" stroke-opacity="0.22" fill="none" stroke-width="1.5"/>`;
  out += `<circle cx="600" cy="760" r="470" stroke="${accent}" stroke-opacity="0.1" fill="none" stroke-width="1"/>`;
  return out;
}

function graph(rand, accent) {
  const nodes = [];
  for (let i = 0; i < 30; i += 1) {
    nodes.push({
      x: 120 + rand() * 960,
      y: 300 + rand() * 1000,
      r: 4 + rand() * 9,
    });
  }
  let out = '';
  nodes.forEach((n, i) => {
    const m = nodes[(i * 7 + 3) % nodes.length];
    if (m && m !== n) {
      out += `<line x1="${round(n.x)}" y1="${round(n.y)}" x2="${round(m.x)}" y2="${round(
        m.y,
      )}" stroke="${accent}" stroke-opacity="0.18" stroke-width="1"/>`;
    }
  });
  nodes.forEach((n) => {
    out += `<circle cx="${round(n.x)}" cy="${round(n.y)}" r="${round(
      n.r + 14,
    )}" stroke="${accent}" stroke-opacity="0.12" fill="none" stroke-width="1"/>`;
    out += `<circle cx="${round(n.x)}" cy="${round(n.y)}" r="${round(n.r)}" fill="${accent}" fill-opacity="0.75"/>`;
  });
  return out;
}

function tiles(rand, accent) {
  let out = '';
  const cols = 9;
  const rows = 12;
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const d = Math.hypot(x - cols / 2, y - rows / 2);
      const o = Math.max(0.02, 0.5 - d * 0.07) * (0.6 + rand() * 0.8);
      out += `<rect x="${round(150 + x * 100)}" y="${round(
        320 + y * 100,
      )}" width="58" height="58" rx="6" fill="${accent}" fill-opacity="${round(o)}"/>`;
    }
  }
  out += `<path d="M150 1260 L1050 420" stroke="${accent}" stroke-opacity="0.5" stroke-width="2"/>`;
  out += `<path d="M150 1340 L1050 500" stroke="${accent}" stroke-opacity="0.2" stroke-width="1"/>`;
  return out;
}

function chevrons(rand, accent) {
  let out = '';
  for (let i = 0; i < 13; i += 1) {
    const y = 300 + i * 78;
    const off = 120 + rand() * 180;
    out += `<path d="M${round(off)} ${round(y)} L${round(off + 190)} ${round(y + 120)} L${round(
      off,
    )} ${round(y + 240)}" stroke="${accent}" stroke-opacity="${round(0.12 + i * 0.045)}" stroke-width="${
      i % 4 === 0 ? 3 : 1.4
    }" fill="none"/>`;
  }
  for (let i = 0; i < 46; i += 1) {
    out += `<circle cx="${round(300 + rand() * 800)}" cy="${round(300 + rand() * 1000)}" r="${round(
      1 + rand() * 2.6,
    )}" fill="${accent}" fill-opacity="${round(0.2 + rand() * 0.6)}"/>`;
  }
  return out;
}

const motifs = { rings, waveform, graph, tiles, chevrons };

// Keep slugs and accents in sync with `projects` in data/content.ts.
const posters = [
  { slug: 'nepse-portfolio', accent: '#5AD1FF', motif: 'graph', seed: 42 },
  { slug: 'jerzy-wears', accent: '#FF6FAE', motif: 'tiles', seed: 113 },
  { slug: 'sewa-tracker', accent: '#56E0B9', motif: 'graph', seed: 57 },
  // Project accent is Oxford navy #1E3D5A; lightened here so it reads on the dark cover.
  { slug: 'progress-tracker', accent: '#5A86B0', motif: 'rings', seed: 91 },
  { slug: 'rag-document-qa', accent: '#FFB454', motif: 'chevrons', seed: 33 },
];

function buildSvg({ accent, motif, seed }) {
  const rand = rng(seed);
  const art = motifs[motif](rand, accent);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="glow" cx="50%" cy="42%" r="62%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.26"/>
      <stop offset="55%" stop-color="${accent}" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="#08090A" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#08090A" stop-opacity="0"/>
      <stop offset="72%" stop-color="#08090A" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#08090A" stop-opacity="0.95"/>
    </linearGradient>
    <filter id="noise">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
  </defs>
  <rect width="${W}" height="${H}" fill="#0A0B0C"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <g>${art}</g>
  <rect width="${W}" height="${H}" fill="url(#fade)"/>
  <rect width="${W}" height="${H}" filter="url(#noise)" opacity="0.07"/>
  <rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1"/>
  <rect x="40" y="40" width="64" height="4" fill="${accent}" fill-opacity="0.85"/>
  <circle cx="${W - 88}" cy="88" r="7" fill="${accent}" fill-opacity="0.85"/>
</svg>`;
}

/**
 * Cover base for a real screenshot: accent glow, faint grid, soft shadow and a
 * browser window chrome. The screenshot itself is composited on top at
 * SHOT_X / SHOT_Y by main().
 */
function shotBaseSvg(accent) {
  let grid = '';
  for (let x = 60; x < W; x += 80) {
    grid += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#FFFFFF" stroke-opacity="0.025"/>`;
  }
  for (let y = 60; y < H; y += 80) {
    grid += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#FFFFFF" stroke-opacity="0.025"/>`;
  }
  const winBottom = WIN.y + WIN.bar + WIN.pad + SHOT_H + WIN.pad;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="glow" cx="50%" cy="44%" r="60%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.30"/>
      <stop offset="55%" stop-color="${accent}" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#08090A" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#08090A" stop-opacity="0"/>
      <stop offset="72%" stop-color="#08090A" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#08090A" stop-opacity="0.95"/>
    </linearGradient>
    <filter id="soft" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="55"/>
    </filter>
    <filter id="noise">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
  </defs>
  <rect width="${W}" height="${H}" fill="#0A0B0C"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  ${grid}
  <ellipse cx="${W / 2}" cy="${WIN.y + 380}" rx="470" ry="340" fill="${accent}" opacity="0.10" filter="url(#soft)"/>
  <ellipse cx="${W / 2}" cy="${winBottom + 24}" rx="430" ry="34" fill="#000000" opacity="0.6" filter="url(#soft)"/>
  <rect x="${WIN.x}" y="${WIN.y}" width="${WIN.w}" height="${winBottom - WIN.y}" rx="16" fill="#101114" stroke="#FFFFFF" stroke-opacity="0.16"/>
  <path d="M${WIN.x + 16} ${WIN.y} h${WIN.w - 32} a16 16 0 0 1 16 16 v${WIN.bar - 16} h-${WIN.w} v-${WIN.bar - 16} a16 16 0 0 1 16 -16 z" fill="#17181C"/>
  <circle cx="${WIN.x + 32}" cy="${WIN.y + 22}" r="5" fill="#FF5F57" opacity="0.8"/>
  <circle cx="${WIN.x + 52}" cy="${WIN.y + 22}" r="5" fill="#FEBC2E" opacity="0.8"/>
  <circle cx="${WIN.x + 72}" cy="${WIN.y + 22}" r="5" fill="#28C840" opacity="0.8"/>
  <rect x="${W / 2 - 220}" y="${WIN.y + 13}" width="440" height="18" rx="9" fill="#FFFFFF" fill-opacity="0.07"/>
  <circle cx="${W / 2 - 204}" cy="${WIN.y + 22}" r="3" fill="${accent}" opacity="0.8"/>
  <rect x="${SHOT_X}" y="${SHOT_Y}" width="${SHOT_W}" height="${SHOT_H}" fill="none" stroke="#FFFFFF" stroke-opacity="0.06"/>
  <rect width="${W}" height="${H}" fill="url(#fade)"/>
  <rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1"/>
  <rect x="40" y="40" width="64" height="4" fill="${accent}" fill-opacity="0.85"/>
  <circle cx="${W - 88}" cy="88" r="7" fill="${accent}" fill-opacity="0.85"/>
  <rect width="${W}" height="${H}" filter="url(#noise)" opacity="0.07"/>
</svg>`;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const manifest = [];

  for (const poster of posters) {
    const shotPath = path.join(SHOTS_DIR, `${poster.slug}.png`);
    const hasShot = existsSync(shotPath);
    const file = path.join(OUT_DIR, `${poster.slug}.png`);

    let cover;
    if (hasShot) {
      const base = await sharp(Buffer.from(shotBaseSvg(poster.accent)), { density: 144 })
        .resize(W, H)
        .png()
        .toBuffer();
      const mask = Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${SHOT_W}" height="${SHOT_H}"><rect width="${SHOT_W}" height="${SHOT_H}" rx="6" fill="#fff"/></svg>`,
      );
      const shot = await sharp(shotPath)
        .resize(SHOT_W, SHOT_H, { fit: 'cover' })
        .composite([{ input: mask, blend: 'dest-in' }])
        .png()
        .toBuffer();
      cover = await sharp(base)
        .composite([{ input: shot, left: SHOT_X, top: SHOT_Y }])
        .png()
        .toBuffer();
    } else {
      cover = await sharp(Buffer.from(buildSvg(poster)), { density: 144 })
        .resize(W, H)
        .png()
        .toBuffer();
    }

    await sharp(cover)
      .png(
        hasShot
          ? { compressionLevel: 9 }
          : { compressionLevel: 9, palette: true, quality: 92 },
      )
      .toFile(file);

    const blur = await sharp(cover).resize(16).webp({ quality: 40 }).toBuffer();

    manifest.push({
      slug: poster.slug,
      width: W,
      height: H,
      blurDataURL: `data:image/webp;base64,${blur.toString('base64')}`,
    });

    console.log(`  ✓ public/work/${poster.slug}.png${hasShot ? ' (screenshot)' : ''}`);
  }

  const file = `// AUTO-GENERATED by scripts/generate-posters.mjs — do not edit by hand.
// Run \`npm run posters\` to regenerate after changing project slugs.

export type PosterMeta = {
  slug: string;
  width: number;
  height: number;
  blurDataURL: string;
};

export const posters: Record<string, PosterMeta> = {
${manifest
  .map(
    (m) =>
      `  '${m.slug}': {\n    slug: '${m.slug}',\n    width: ${m.width},\n    height: ${m.height},\n    blurDataURL:\n      '${m.blurDataURL}',\n  },`,
  )
  .join('\n')}
};

export function getPoster(slug: string): PosterMeta | undefined {
  return posters[slug];
}
`;

  await writeFile(DATA_FILE, file, 'utf8');
  console.log(`  ✓ data/posters.ts`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
