import { ArtFrame, delay, type ArtProps } from './ArtFrame';
import { polar, type Point } from './geometry';
import { useArtPointer } from './use-art-pointer';

const CENTER: Point = { x: 160, y: 186 };
const INNER = 58;
const OUTER = 90;
const STONES = 9;
const KEYSTONE = Math.floor(STONES / 2);
const STEP = 180 / STONES;
const GAP = 0.8;

function voussoir(index: number): string {
  const start = 180 - index * STEP - GAP;
  const end = 180 - (index + 1) * STEP + GAP;
  const points = [polar(CENTER, INNER, start), polar(CENTER, OUTER, start), polar(CENTER, OUTER, end), polar(CENTER, INNER, end)];
  return `M${points.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}z`;
}

const THRUST_RADIUS = (INNER + OUTER) / 2;

/**
 * Arquitetura: um arco de pedras que se monta peça por peça até a pedra-chave. Com o
 * ponteiro sobre ele, aparece a linha de empuxo que corre por dentro das pedras: o arco
 * trabalha comprimido.
 */
export function ArchitectureArt({ live }: ArtProps) {
  const { point, handlers } = useArtPointer(live);

  return (
    <ArtFrame {...handlers}>
      <line x1={28} y1={222} x2={292} y2={222} className="ta-line ta-thin" />
      <rect x={CENTER.x - OUTER} y={CENTER.y} width={OUTER - INNER} height={36} className="ta-line ta-fill-paper" />
      <rect x={CENTER.x + INNER} y={CENTER.y} width={OUTER - INNER} height={36} className="ta-line ta-fill-paper" />
      {Array.from({ length: STONES }, (_, index) => (
        <path
          key={index}
          d={voussoir(index)}
          className={['ta-line', 'ta-drop', index === KEYSTONE ? 'ta-fill-ochre' : 'ta-fill-paper'].join(' ')}
          style={delay(0.15 + Math.min(index, STONES - 1 - index) * 0.18)}
        />
      ))}
      {point && (
        <g className="ta-thrust">
          <path
            d={`M${CENTER.x - THRUST_RADIUS} ${CENTER.y}A${THRUST_RADIUS} ${THRUST_RADIUS} 0 0 1 ${CENTER.x + THRUST_RADIUS} ${CENTER.y}`}
            className="ta-line ta-deep ta-guide"
          />
          <path d={`M${CENTER.x - THRUST_RADIUS} ${CENTER.y}l-6 22m6-22l5 18`} className="ta-line ta-deep" />
          <path d={`M${CENTER.x + THRUST_RADIUS} ${CENTER.y}l6 22m-6-22l-5 18`} className="ta-line ta-deep" />
        </g>
      )}
    </ArtFrame>
  );
}
