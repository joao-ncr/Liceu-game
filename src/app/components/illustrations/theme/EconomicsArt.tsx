import { ArtFrame, type ArtProps } from './ArtFrame';
import { clamp, marketEquilibrium } from './geometry';
import { useArtPointer } from './use-art-pointer';

const ORIGIN = { x: 50, y: 200 };
const toX = (quantity: number) => ORIGIN.x + quantity * 24;
const toY = (price: number) => ORIGIN.y - price * 17;
const DEFAULT_INTERCEPT = 7.5;

/**
 * Economia: oferta e demanda. Subindo e descendo o ponteiro, a demanda se desloca e o
 * ponto de equilíbrio (preço e quantidade) acompanha ao longo da curva de oferta.
 */
export function EconomicsArt({ live }: ArtProps) {
  const { point, handlers } = useArtPointer(live);
  const intercept = point ? clamp(9.5 - ((point.y - 30) / 170) * 5, 4.5, 9.5) : DEFAULT_INTERCEPT;
  const demandEnd = Math.min(10, intercept / 0.8);
  const { quantity, price } = marketEquilibrium(intercept);
  const eq = { x: toX(quantity), y: toY(price) };

  return (
    <ArtFrame {...handlers}>
      <path d={`M${ORIGIN.x} 26V${ORIGIN.y}H294`} className="ta-line" />
      <path d="M46 32l4-7 4 7M288 196l7 4-7 4" className="ta-line" />
      <text className="ta-label" x={36} y={34} fontSize={13} textAnchor="middle">
        P
      </text>
      <text className="ta-label" x={292} y={218} fontSize={13} textAnchor="middle">
        Q
      </text>
      <line x1={eq.x} y1={eq.y} x2={eq.x} y2={ORIGIN.y} className="ta-line ta-thin ta-soft ta-guide" />
      <line x1={ORIGIN.x} y1={eq.y} x2={eq.x} y2={eq.y} className="ta-line ta-thin ta-soft ta-guide" />
      <line
        x1={toX(0)}
        y1={toY(1)}
        x2={toX(10)}
        y2={toY(9)}
        pathLength={1}
        className="ta-line ta-bold ta-draw"
      />
      <line
        x1={toX(0)}
        y1={toY(intercept)}
        x2={toX(demandEnd)}
        y2={toY(intercept - 0.8 * demandEnd)}
        pathLength={1}
        className="ta-line ta-bold ta-deep ta-draw"
      />
      <circle cx={eq.x} cy={eq.y} r={6} className="ta-fill-ochre ta-pulse" style={{ transformOrigin: `${eq.x}px ${eq.y}px` }} />
    </ArtFrame>
  );
}
