import { ArtFrame, delay, type ArtProps } from './ArtFrame';
import { ART_WIDTH, clamp } from './geometry';
import { useArtPointer } from './use-art-pointer';

const UNIT = 12;
const OFFSET_X = 34;
const OFFSET_Y = 42;
const x = (units: number) => OFFSET_X + units * UNIT;
const y = (units: number) => OFFSET_Y + units * UNIT;

/** Quadrados de Fibonacci (1, 1, 2, 3, 5, 8, 13), do menor ao maior, num retângulo 21 × 13. */
const SQUARES = [
  { col: 15, row: 9, size: 1 },
  { col: 15, row: 8, size: 1 },
  { col: 13, row: 8, size: 2 },
  { col: 13, row: 10, size: 3 },
  { col: 16, row: 8, size: 5 },
  { col: 13, row: 0, size: 8 },
  { col: 0, row: 0, size: 13 },
] as const;

/** Um quarto de círculo em cada quadrado, do maior para o menor: a espiral áurea aproximada. */
const SPIRAL = [
  `M${x(0)} ${y(13)}`,
  `A${13 * UNIT} ${13 * UNIT} 0 0 1 ${x(13)} ${y(0)}`,
  `A${8 * UNIT} ${8 * UNIT} 0 0 1 ${x(21)} ${y(8)}`,
  `A${5 * UNIT} ${5 * UNIT} 0 0 1 ${x(16)} ${y(13)}`,
  `A${3 * UNIT} ${3 * UNIT} 0 0 1 ${x(13)} ${y(10)}`,
  `A${2 * UNIT} ${2 * UNIT} 0 0 1 ${x(15)} ${y(8)}`,
  `A${UNIT} ${UNIT} 0 0 1 ${x(16)} ${y(9)}`,
].join(' ');

/** Matemática: a espiral de Fibonacci. Movendo o ponteiro, os quadrados acendem em sequência. */
export function MathArt({ live }: ArtProps) {
  const { point, handlers } = useArtPointer(live);
  const lit = point ? clamp(Math.ceil((point.x / ART_WIDTH) * SQUARES.length), 1, SQUARES.length) : SQUARES.length;

  return (
    <ArtFrame {...handlers}>
      {SQUARES.map(({ col, row, size }, index) => {
        const side = size * UNIT;
        const on = index < lit;
        return (
          <g key={`${col}-${row}`} className="ta-pop" style={delay(0.1 + index * 0.12)}>
            <rect
              x={x(col)}
              y={y(row)}
              width={side}
              height={side}
              className={['ta-line', 'ta-thin', on ? 'ta-fill-tint' : 'ta-fill-none'].join(' ')}
            />
            {on && (
              <text
                className="ta-label"
                x={x(col) + side / 2}
                y={y(row) + side / 2}
                fontSize={clamp(side * 0.38, 6, 30)}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {size}
              </text>
            )}
          </g>
        );
      })}
      <path d={SPIRAL} pathLength={1} className="ta-line ta-accent ta-bold ta-draw" />
    </ArtFrame>
  );
}
