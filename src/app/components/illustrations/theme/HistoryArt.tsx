import { ArtFrame, type ArtProps } from './ArtFrame';
import { polar, type Point } from './geometry';
import { useArtPointer } from './use-art-pointer';

const CENTER: Point = { x: 160, y: 126 };
const TICKS = Array.from({ length: 72 }, (_, index) => index * 5);
const STARS = [20, 95, 160, 230, 300];

/**
 * História: um astrolábio. A "aranha" com as estrelas gira devagar, como o céu; a
 * alidade (a régua de mira) acompanha o ponteiro, como quem mede a altura de um astro.
 */
export function HistoryArt({ live }: ArtProps) {
  const { point, handlers } = useArtPointer(live);
  const angle = point ? (Math.atan2(-(point.y - CENTER.y), point.x - CENTER.x) * 180) / Math.PI : 25;

  return (
    <ArtFrame {...handlers}>
      <circle cx={CENTER.x} cy={20} r={7} className="ta-line ta-fill-paper" />
      <path d="M148 38q12-14 24 0" className="ta-line" />
      <circle cx={CENTER.x} cy={CENTER.y} r={94} className="ta-line ta-bold ta-fill-paper ta-draw" pathLength={1} />
      <circle cx={CENTER.x} cy={CENTER.y} r={84} className="ta-line ta-thin" />
      {TICKS.map((degrees) => {
        const inner = polar(CENTER, 84, degrees);
        const outer = polar(CENTER, degrees % 30 === 0 ? 92 : 88, degrees);
        return <line key={degrees} x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} className="ta-line ta-hair" />;
      })}
      <circle cx={CENTER.x} cy={CENTER.y} r={60} className="ta-line ta-thin ta-soft" />
      <circle cx={CENTER.x} cy={CENTER.y} r={36} className="ta-line ta-thin ta-soft" />
      <line x1={CENTER.x - 84} y1={CENTER.y} x2={CENTER.x + 84} y2={CENTER.y} className="ta-line ta-hair ta-soft" />
      <line x1={CENTER.x} y1={CENTER.y - 84} x2={CENTER.x} y2={CENTER.y + 84} className="ta-line ta-hair ta-soft" />
      <g className="ta-spin" style={{ transformOrigin: `${CENTER.x}px ${CENTER.y}px` }}>
        <circle cx={CENTER.x} cy={CENTER.y - 14} r={50} className="ta-line ta-accent" />
        <circle cx={CENTER.x} cy={CENTER.y} r={70} className="ta-line ta-hair ta-accent" />
        {STARS.map((degrees) => {
          const tip = polar(CENTER, 80, degrees);
          const left = polar(CENTER, 68, degrees - 5);
          const right = polar(CENTER, 68, degrees + 5);
          return (
            <path
              key={degrees}
              d={`M${tip.x} ${tip.y}L${left.x} ${left.y}L${right.x} ${right.y}z`}
              className="ta-fill-ochre"
            />
          );
        })}
      </g>
      <g transform={`rotate(${-angle} ${CENTER.x} ${CENTER.y})`}>
        <line x1={CENTER.x - 92} y1={CENTER.y} x2={CENTER.x + 92} y2={CENTER.y} className="ta-line ta-bold ta-ink" />
        <rect x={CENTER.x + 58} y={CENTER.y - 7} width={5} height={14} className="ta-fill-ink" />
        <rect x={CENTER.x - 63} y={CENTER.y - 7} width={5} height={14} className="ta-fill-ink" />
      </g>
      <circle cx={CENTER.x} cy={CENTER.y} r={4} className="ta-fill-ochre" />
    </ArtFrame>
  );
}
