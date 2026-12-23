import { ArtFrame, delay, type ArtProps } from './ArtFrame';
import { clamp, eraAt, silhouetteAt, SILHOUETTES, type Silhouette } from './geometry';
import { useArtPointer } from './use-art-pointer';

const CX = 160;
const BUST = { half: 22, y: 90 };
const SHOULDER = { half: 27, y: 70 };
const ERA_X = SILHOUETTES.map((_, i) => 112 + i * 32);

function dressPath({ waist, waistY, hem, hemY }: Silhouette): string {
  // A saia sai da cintura e se abre até a barra; o ponto de controle dá o volume (sino ou reta).
  const controlY = waistY + (hemY - waistY) * 0.6;
  const side = (sign: 1 | -1) => ({
    bust: CX + sign * BUST.half,
    waist: CX + sign * waist,
    control: CX + sign * (waist + (hem - waist) * 0.85),
    hem: CX + sign * hem,
  });
  const r = side(1);
  const l = side(-1);
  return [
    `M${CX - SHOULDER.half} ${SHOULDER.y}Q${CX} ${SHOULDER.y - 8} ${CX + SHOULDER.half} ${SHOULDER.y}`,
    `L${r.bust} ${BUST.y}L${r.waist} ${waistY}Q${r.control} ${controlY} ${r.hem} ${hemY}`,
    `Q${CX} ${hemY + 7} ${l.hem} ${hemY}Q${l.control} ${controlY} ${l.waist} ${waistY}L${l.bust} ${BUST.y}Z`,
  ].join('');
}

/**
 * Moda: um manequim que muda de silhueta. Da esquerda para a direita, o ponteiro passa
 * pela crinolina, pela cintura baixa dos anos 1920, pela saia rodada dos 1950 e pela minissaia.
 */
export function FashionArt({ live }: ArtProps) {
  const { point, handlers } = useArtPointer(live);
  const t = point ? clamp((point.x - 40) / 240, 0, 1) : 0;
  const shape = silhouetteAt(t);
  const era = eraAt(t);

  return (
    <ArtFrame {...handlers}>
      <line x1={CX} y1={shape.hemY} x2={CX} y2={214} className="ta-line ta-bold ta-ink" />
      <path d="M138 216H182" className="ta-line ta-bold ta-ink" />
      <path d={dressPath(shape)} className="ta-line ta-fill-tint" data-era={era} />
      <path
        d={`M${CX - shape.waist} ${shape.waistY}Q${CX} ${shape.waistY + 5} ${CX + shape.waist} ${shape.waistY}`}
        className="ta-line ta-thin ta-accent"
      />
      <path d="M152 58V66M168 58V66" className="ta-line ta-thin" />
      <circle cx={CX} cy={50} r={9} className="ta-line ta-fill-paper ta-pop" />

      <g className="ta-sway">
        <path d="M230 64L246 64L252 76L246 88L230 88Z" className="ta-line ta-thin ta-fill-paper" />
        <circle cx={236} cy={76} r={2.4} className="ta-fill-ink" />
        <path d="M236 76Q222 66 214 52" className="ta-line ta-hair" />
      </g>
      <path d="M72 70Q86 94 70 118Q56 140 76 160" className="ta-line ta-thin ta-accent ta-guide ta-drift" />

      {ERA_X.map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={230}
          r={4}
          className={`ta-line ta-thin ${i === era ? 'ta-fill-moss' : 'ta-fill-paper'} ta-pop`}
          style={delay(0.2 + i * 0.08)}
        />
      ))}
    </ArtFrame>
  );
}
