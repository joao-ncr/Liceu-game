import { ArtFrame, delay, type ArtProps } from './ArtFrame';
import { lineage, nearestPoint } from './geometry';
import { useArtPointer } from './use-art-pointer';

interface Member {
  readonly id: string;
  readonly parent: string | null;
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** Tronco, três filhos e seis netos espalhados pelas cortes (como a rede da “avó da Europa”). */
const MEMBERS: readonly Member[] = [
  { id: 'root', parent: null, x: 160, y: 66, r: 15 },
  { id: 'c0', parent: 'root', x: 88, y: 128, r: 11 },
  { id: 'c1', parent: 'root', x: 160, y: 128, r: 11 },
  { id: 'c2', parent: 'root', x: 232, y: 128, r: 11 },
  { id: 'g0', parent: 'c0', x: 62, y: 188, r: 8 },
  { id: 'g1', parent: 'c0', x: 108, y: 188, r: 8 },
  { id: 'g2', parent: 'c1', x: 140, y: 188, r: 8 },
  { id: 'g3', parent: 'c1', x: 180, y: 188, r: 8 },
  { id: 'g4', parent: 'c2', x: 212, y: 188, r: 8 },
  { id: 'g5', parent: 'c2', x: 258, y: 188, r: 8 },
];
const PARENTS: Readonly<Record<string, string | null>> = Object.fromEntries(MEMBERS.map((m) => [m.id, m.parent]));
const BY_ID = new Map(MEMBERS.map((m) => [m.id, m]));
const DEFAULT_MEMBER = 'g4';

/** Ligação em “cotovelo” do pai ao filho, como nas árvores genealógicas impressas. */
function link(parent: Member, child: Member): string {
  const middle = (parent.y + parent.r + child.y - child.r) / 2;
  return `M${parent.x} ${parent.y + parent.r}V${middle}H${child.x}V${child.y - child.r}`;
}

/**
 * Cortes e Dinastias: uma árvore genealógica coroada. Passando o ponteiro sobre um
 * descendente, a linhagem dele acende até o tronco da família.
 */
export function CourtsArt({ live }: ArtProps) {
  const { point, handlers } = useArtPointer(live);
  const focus = point ? (nearestPoint(MEMBERS, point)?.id ?? DEFAULT_MEMBER) : DEFAULT_MEMBER;
  const kin = new Set(lineage(PARENTS, focus));

  return (
    <ArtFrame {...handlers}>
      {MEMBERS.map((child) => {
        const parent = child.parent ? BY_ID.get(child.parent) : undefined;
        if (!parent) return null;
        const on = kin.has(child.id);
        return (
          <path
            key={`link-${child.id}`}
            d={link(parent, child)}
            className={`ta-line ${on ? 'ta-kin-link--on' : 'ta-thin ta-soft'}`}
          />
        );
      })}
      <path
        d="M144 46L147 30L154 39L160 26L166 39L173 30L176 46Z"
        className="ta-line ta-thin ta-fill-ochre ta-pop"
        style={delay(0.1)}
      />
      {MEMBERS.map(({ id, x, y, r }, index) => (
        <circle
          key={id}
          cx={x}
          cy={y}
          r={r}
          className={`ta-line ta-kin${kin.has(id) ? ' ta-kin--on' : ''} ta-pop`}
          data-member={id}
          data-kin={kin.has(id) ? 'true' : 'false'}
          style={delay(index * 0.06)}
        />
      ))}
    </ArtFrame>
  );
}
