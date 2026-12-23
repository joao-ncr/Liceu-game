import { ArtFrame, delay, type ArtProps } from './ArtFrame';
import { helix, type Point } from './geometry';
import { useArtPointer } from './use-art-pointer';

const LAYOUT = { top: 30, bottom: 210, center: 160, amplitude: 38, turns: 1.5, rungs: 14 };
const DEFAULT_PHASE = 0.6;
/** Nucleotídeos soltos ao redor da hélice (enfeite com animação ambiente). */
const FREE = [
  { x: 82, y: 64, pair: 0 },
  { x: 244, y: 92, pair: 1 },
  { x: 92, y: 170, pair: 2 },
  { x: 236, y: 188, pair: 3 },
];

const toPath = (points: readonly Point[]) =>
  points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');

/**
 * Biologia: a dupla hélice do DNA. Movendo o ponteiro na horizontal, a hélice gira; os
 * degraus ligam as fitas com pares de bases de cores alternadas.
 */
export function BiologyArt({ live }: ArtProps) {
  const { point, handlers } = useArtPointer(live);
  const phase = point ? (point.x / 320) * 2 * Math.PI : DEFAULT_PHASE;
  const { strandA, strandB, rungs } = helix(LAYOUT, phase);

  return (
    <ArtFrame {...handlers}>
      {rungs.map(({ y, a, b, pair }, index) => {
        const middle = (a + b) / 2;
        return (
          <g key={index} className="ta-pop" style={delay(0.2 + index * 0.05)}>
            <line x1={a} y1={y} x2={middle} y2={y} className={`ta-line ta-base ta-base--${pair}`} />
            <line x1={middle} y1={y} x2={b} y2={y} className={`ta-line ta-base ta-base--${3 - pair}`} />
          </g>
        );
      })}
      <path d={toPath(strandA)} pathLength={1} className="ta-line ta-bold ta-draw" data-strand="a" />
      <path d={toPath(strandB)} pathLength={1} className="ta-line ta-bold ta-deep ta-draw" data-strand="b" />
      {FREE.map(({ x, y, pair }, index) => (
        <g key={index} className="ta-drift" style={delay(index * 0.8)}>
          <line x1={x - 9} y1={y} x2={x + 3} y2={y} className={`ta-line ta-base ta-base--${pair}`} />
          <circle cx={x - 11} cy={y} r={4} className="ta-line ta-thin ta-fill-paper" />
        </g>
      ))}
    </ArtFrame>
  );
}
