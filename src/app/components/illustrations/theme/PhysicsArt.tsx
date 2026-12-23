import { useId } from 'react';
import { ArtFrame, delay, type ArtProps } from './ArtFrame';
import { clamp, type Point } from './geometry';
import { useArtPointer } from './use-art-pointer';

const RINGS = [16, 32, 48, 64, 80, 96, 112];
const FIRST_SOURCE: Point = { x: 105, y: 120 };

function Waves({ source, accent, live }: { source: Point; accent: boolean; live: boolean }) {
  const tone = accent ? 'ta-accent' : 'ta-soft';
  return (
    <g>
      {RINGS.map((radius) => (
        <circle key={radius} cx={source.x} cy={source.y} r={radius} className={`ta-line ta-thin ${tone} ta-faint`} />
      ))}
      {live &&
        [0, 1, 2].map((wave) => (
          <circle
            key={wave}
            cx={source.x}
            cy={source.y}
            r={112}
            className={`ta-line ta-thin ${tone} ta-ripple`}
            style={{ transformOrigin: `${source.x}px ${source.y}px`, ...delay(wave * 1.2) }}
          />
        ))}
      <circle cx={source.x} cy={source.y} r={5} className={accent ? 'ta-fill-ochre' : 'ta-fill-moss'} />
    </g>
  );
}

/**
 * Física: duas fontes de ondas e o padrão de interferência que nasce da sobreposição.
 * O ponteiro desloca a segunda fonte e o padrão muda junto.
 */
export function PhysicsArt({ live }: ArtProps) {
  const clipId = useId();
  const { point, handlers } = useArtPointer(live);
  const second: Point = { x: point ? clamp(point.x, 150, 285) : 215, y: 120 };

  return (
    <ArtFrame {...handlers}>
      <defs>
        <clipPath id={clipId}>
          <circle cx={160} cy={120} r={108} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <Waves source={FIRST_SOURCE} accent={false} live={live} />
        <Waves source={second} accent live={live} />
      </g>
    </ArtFrame>
  );
}
