import { useId } from 'react';
import { ArtFrame, delay, type ArtProps } from './ArtFrame';
import { breach, clamp } from './geometry';
import { useArtPointer } from './use-art-pointer';

const WATER_Y = 170;
const HEIGHT = 74;
const TRAVEL = 120;
const DEFAULT_PROGRESS = 0.38;
/** Ondas da superfície: o mesmo trecho repetido, deslizando devagar no modo vivo. */
const WAVES = 'M20 170q12-6 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0';

/**
 * Brasil: uma baleia-jubarte saltando diante do litoral, como as que voltaram à costa
 * brasileira. O ponteiro, da esquerda para a direita, percorre o salto.
 */
export function BrazilArt({ live }: ArtProps) {
  const clipId = useId();
  const { point, handlers } = useArtPointer(live);
  const progress = point ? clamp((point.x - 40) / 240, 0, 1) : DEFAULT_PROGRESS;
  const { lift, dx, noseUp } = breach(progress, HEIGHT, TRAVEL);
  const centerY = WATER_Y - 4 - lift;

  return (
    <ArtFrame {...handlers}>
      <clipPath id={clipId}>
        <circle cx={160} cy={120} r={108} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <path d="M196 172Q212 128 230 150Q246 96 270 140Q280 128 296 172Z" className="ta-line ta-thin ta-soft ta-fill-tint" />
        <circle cx={92} cy={70} r={12} className="ta-line ta-thin ta-accent ta-fill-none ta-pop" />

        <g transform={`translate(${160 + dx} ${centerY}) rotate(${-noseUp})`} data-lift={lift.toFixed(1)}>
          <path d="M-55 4Q-30-14 10-16Q44-16 58-2Q48 12 18 14Q-20 16-55 4Z" className="ta-line ta-fill-moss" />
          <path d="M-55 4L-66 0" className="ta-line ta-bold" />
          <path d="M-66 0Q-78-16-88-13Q-77-5-71 0Q-77 5-88 13Q-78 16-66 0Z" className="ta-line ta-fill-moss" />
          <path d="M10 8Q-4 30-28 38Q-13 24-2 10Z" className="ta-line ta-fill-paper" />
          <path d="M22 9Q40 8 52 3M20 12Q38 12 49 7" className="ta-line ta-hair ta-fill-none ta-soft" />
          <circle cx={42} cy={-5} r={1.8} className="ta-fill-paper" />
        </g>

        <rect x={40} y={WATER_Y} width={240} height={70} className="ta-sea" />
        <path d={WAVES} className="ta-line ta-drift" />
        <path d="M44 186q14-5 28 0M120 196q14-5 28 0M206 190q14-5 28 0" className="ta-line ta-thin ta-soft ta-sway" />

        {[0, 1.2, 2.4].map((wait) => (
          <ellipse
            key={wait}
            cx={160 - TRAVEL / 2}
            cy={WATER_Y + 2}
            rx={34}
            ry={6}
            className="ta-line ta-thin ta-soft ta-ripple"
            style={{ ...delay(wait), transformOrigin: `${160 - TRAVEL / 2}px ${WATER_Y + 2}px` }}
          />
        ))}
      </g>
    </ArtFrame>
  );
}
