import { ImageResponse } from 'next/og';
import { content } from '@/data/content';

export const alt = `${content.name} — ${content.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/**
 * Social card, generated at build/request time with Satori — no image asset to
 * keep in sync with the content file.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          backgroundColor: '#08090A',
          color: '#ECEDEA',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: -160,
            top: -120,
            width: 620,
            height: 620,
            borderRadius: 9999,
            background:
              'radial-gradient(circle at 50% 50%, rgba(200,255,61,0.28), rgba(200,255,61,0.04) 55%, transparent 72%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 96,
            top: 205,
            width: 330,
            height: 330,
            borderRadius: 9999,
            border: '2px solid rgba(200,255,61,0.5)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 150,
            top: 259,
            width: 222,
            height: 222,
            borderRadius: 9999,
            border: '1px dashed rgba(200,255,61,0.35)',
          }}
        />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 22,
            letterSpacing: 4,
            color: '#9AA0A6',
            textTransform: 'uppercase',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 8,
                backgroundColor: '#C8FF3D',
                color: '#0A0B00',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: 1,
              }}
            >
              {content.monogram}
            </div>
            <span style={{ color: '#ECEDEA' }}>{content.name}</span>
          </div>
          <span>Portfolio — 2026</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 104, lineHeight: 1, letterSpacing: -3, fontWeight: 600 }}>
            {content.name}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 44,
              lineHeight: 1.2,
              marginTop: 18,
              color: '#C8FF3D',
            }}
          >
            {`${content.hero.lines.join(' ')}.`}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 24,
            color: '#9AA0A6',
            borderTop: '1px solid rgba(236,237,234,0.14)',
            paddingTop: 24,
          }}
        >
          <span>{content.role}</span>
          <span>{content.location}</span>
        </div>
      </div>
    ),
    size,
  );
}
