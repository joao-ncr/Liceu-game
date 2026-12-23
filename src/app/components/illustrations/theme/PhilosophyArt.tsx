import { useId } from 'react';
import { ArtFrame, type ArtProps } from './ArtFrame';
import { clamp, shadowX } from './geometry';
import { useArtPointer } from './use-art-pointer';

/** Silhuetas centradas na origem (cerca de 18 unidades de altura). */
const SHAPES = {
  amphora: 'M-3 -9h6v2q5 3 5 8q0 6-5 8h-6q-5-2-5-8q0-5 5-8z',
  bird: 'M-9 1q4-7 9-1q5-6 9 1q-5-2-9 2q-4-4-9-2z',
  tree: 'M0-10l7 9h-4l5 6h-16l5-6h-4zM-1.2 5h2.4v4h-2.4z',
} as const;

const OBJECTS = [
  { shape: SHAPES.amphora, x: 118 },
  { shape: SHAPES.bird, x: 162 },
  { shape: SHAPES.tree, x: 206 },
];
const PRISONERS = [122, 162, 202];
const WALL = { x: 52, y: 40, width: 216, height: 100 };
const MAGNIFICATION = 1.7;

/**
 * Filosofia: a caverna de Platão vista de trás dos prisioneiros. O fogo segue o
 * ponteiro e as sombras na parede se deslocam para o lado oposto, como fariam de fato.
 */
export function PhilosophyArt({ live }: ArtProps) {
  const clipId = useId();
  const { point, handlers } = useArtPointer(live);
  const fireX = point ? clamp(point.x, 70, 250) : 178;

  return (
    <ArtFrame {...handlers}>
      <defs>
        <clipPath id={clipId}>
          <rect {...WALL} rx={10} />
        </clipPath>
      </defs>
      <path className="ta-line ta-thin ta-soft ta-draw" pathLength={1} d="M24 232V78Q160-6 296 78v154" />
      <rect {...WALL} rx={10} className="ta-fill-wall" />
      <g clipPath={`url(#${clipId})`}>
        {OBJECTS.map(({ shape, x }) => (
          <g key={x} transform={`translate(${shadowX(x, fireX, MAGNIFICATION)} 92) scale(2.3)`}>
            <path d={shape} className="ta-shadow ta-sway" />
          </g>
        ))}
      </g>
      {PRISONERS.map((x) => (
        <g key={x} className="ta-fill-ink">
          <circle cx={x} cy={152} r={8} />
          <path d={`M${x - 15} 176q0-16 15-16q15 0 15 16z`} />
        </g>
      ))}
      <line x1={100} y1={172} x2={224} y2={172} className="ta-line ta-thin ta-soft" />
      <line x1={58} y1={208} x2={262} y2={208} className="ta-line" />
      {OBJECTS.map(({ shape, x }) => (
        <g key={x} transform={`translate(${x} 196)`}>
          <path d={shape} className="ta-fill-moss" />
        </g>
      ))}
      <g transform={`translate(${fireX} 230)`}>
        <g className="ta-flicker">
          <path d="M0-26q12 10 9 20q-2 7-9 7q-7 0-9-7q-3-10 9-20z" className="ta-fill-ochre" />
          <path d="M0-14q6 6 4 11q-1 3-4 3q-3 0-4-3q-2-5 4-11z" className="ta-fill-paper" />
        </g>
      </g>
    </ArtFrame>
  );
}
