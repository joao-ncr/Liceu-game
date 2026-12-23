import { ArtFrame, delay, type ArtProps } from './ArtFrame';
import { indicatorState, phAt } from './geometry';
import { useArtPointer } from './use-art-pointer';

const NEUTRAL_PH = 7;
const BUBBLES = [
  { x: 132, y: 190, r: 3 },
  { x: 152, y: 182, r: 2.2 },
  { x: 171, y: 192, r: 2.8 },
  { x: 190, y: 186, r: 2 },
  { x: 146, y: 196, r: 1.8 },
];
/** Anel aromático (benzeno) com ligações duplas alternadas, flutuando acima do frasco. */
const RING_CENTER = { x: 78, y: 74 };
const RING = Array.from({ length: 6 }, (_, k) => {
  const angle = ((k * 60 - 90) * Math.PI) / 180;
  return { x: RING_CENTER.x + 20 * Math.cos(angle), y: RING_CENTER.y + 20 * Math.sin(angle) };
});

/**
 * Química: um erlenmeyer com indicador ácido-base. Movendo o ponteiro da esquerda para a
 * direita, o pH sobe e a solução muda de cor (ácida, neutra, básica); bolhas sobem devagar.
 */
export function ChemistryArt({ live }: ArtProps) {
  const { point, handlers } = useArtPointer(live);
  const ph = point ? phAt(point.x) : NEUTRAL_PH;
  const state = indicatorState(ph);
  const markerX = 56 + (ph / 14) * 208;

  return (
    <ArtFrame {...handlers}>
      <path
        d="M127 150H193L216 196Q218 202 212 202H108Q102 202 104 196Z"
        className={`ta-liquid ta-liquid--${state}`}
        data-indicator={state}
      />
      {BUBBLES.map(({ x, y, r }, index) => (
        <circle key={index} cx={x} cy={y} r={r} className="ta-line ta-hair ta-fill-paper ta-rise" style={delay(index * 0.6)} />
      ))}
      <path
        d="M146 66V112L104 196Q102 202 108 202H212Q218 202 216 196L174 112V66"
        pathLength={1}
        className="ta-line ta-bold ta-draw"
      />
      <path d="M140 66H180" className="ta-line ta-bold" />
      <path d="M152 128H162M147 140H160" className="ta-line ta-thin ta-soft" />

      <g className="ta-drift">
        <polygon points={RING.map((p) => `${p.x},${p.y}`).join(' ')} className="ta-line ta-fill-paper" />
        {[0, 2, 4].map((k) => {
          const a = RING[k];
          const b = RING[(k + 1) % 6];
          if (!a || !b) return null;
          const inset = (p: { x: number; y: number }) => ({
            x: RING_CENTER.x + (p.x - RING_CENTER.x) * 0.72,
            y: RING_CENTER.y + (p.y - RING_CENTER.y) * 0.72,
          });
          const ia = inset(a);
          const ib = inset(b);
          return <line key={k} x1={ia.x} y1={ia.y} x2={ib.x} y2={ib.y} className="ta-line ta-thin" />;
        })}
      </g>

      <g className="ta-sway">
        <line x1={240} y1={78} x2={226} y2={94} className="ta-line ta-thin" />
        <line x1={240} y1={78} x2={256} y2={92} className="ta-line ta-thin" />
        <circle cx={240} cy={76} r={10} className="ta-line ta-fill-moss ta-pop" />
        <circle cx={224} cy={97} r={6} className="ta-line ta-thin ta-fill-paper ta-pop" style={delay(0.15)} />
        <circle cx={258} cy={95} r={6} className="ta-line ta-thin ta-fill-paper ta-pop" style={delay(0.3)} />
      </g>

      <rect x={56} y={214} width={69} height={6} className="ta-liquid--acid" />
      <rect x={125} y={214} width={70} height={6} className="ta-liquid--neutral" />
      <rect x={195} y={214} width={69} height={6} className="ta-liquid--base" />
      <path d={`M${markerX} 210l-4-6h8z`} className="ta-fill-ink" />
    </ArtFrame>
  );
}
