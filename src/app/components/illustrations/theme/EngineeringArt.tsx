import { ArtFrame, type ArtProps } from './ArtFrame';
import { clamp, trussMembers, type TrussLayout } from './geometry';
import { useArtPointer } from './use-art-pointer';

const LAYOUT: TrussLayout = { left: 34, right: 286, bottom: 168, top: 104, panels: 6 };

/**
 * Engenharia: treliça de ponte com um carro sobre o tabuleiro. Ocre = barras comprimidas;
 * verde = tracionadas. Ao mover o ponteiro, o carro anda e as diagonais trocam de esforço.
 */
export function EngineeringArt({ live }: ArtProps) {
  const { point, handlers } = useArtPointer(live);
  const loadX = point ? clamp(point.x, 48, 272) : 160;
  const members = trussMembers(LAYOUT, loadX);
  const nodes = new Map<string, { x: number; y: number }>();
  for (const member of members) {
    nodes.set(`${member.from.x},${member.from.y}`, member.from);
    nodes.set(`${member.to.x},${member.to.y}`, member.to);
  }

  return (
    <ArtFrame {...handlers}>
      <path
        className="ta-line ta-thin ta-soft ta-drift"
        d="M14 206 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0"
      />
      {members.map((member) => (
        <line
          key={member.id}
          data-member={member.id}
          x1={member.from.x}
          y1={member.from.y}
          x2={member.to.x}
          y2={member.to.y}
          className={`ta-member ta-member--${member.force}`}
        />
      ))}
      {[...nodes.values()].map(({ x, y }) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={3} className="ta-line ta-thin ta-fill-paper" />
      ))}
      <path className="ta-line ta-fill-paper" d={`M${LAYOUT.left} ${LAYOUT.bottom} l-9 14 h18z`} />
      <path className="ta-line ta-fill-paper" d={`M${LAYOUT.right} ${LAYOUT.bottom} l-9 12 h18z`} />
      <circle cx={LAYOUT.right - 5} cy={LAYOUT.bottom + 15} r={2.5} className="ta-line ta-thin ta-fill-paper" />
      <circle cx={LAYOUT.right + 5} cy={LAYOUT.bottom + 15} r={2.5} className="ta-line ta-thin ta-fill-paper" />
      <g className="ta-load">
        <rect x={loadX - 13} y={LAYOUT.bottom - 16} width={26} height={12} rx={3} className="ta-fill-moss" />
        <circle cx={loadX - 7} cy={LAYOUT.bottom - 3} r={2.6} className="ta-fill-ink" />
        <circle cx={loadX + 7} cy={LAYOUT.bottom - 3} r={2.6} className="ta-fill-ink" />
      </g>
    </ArtFrame>
  );
}
