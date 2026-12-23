import { useState } from 'react';
import { ArtFrame, delay, type ArtProps } from './ArtFrame';
import { hemicycleSeats, largestRemainder } from './geometry';

const SEATS = hemicycleSeats({ x: 160, y: 176 }, [
  { radius: 56, seats: 9 },
  { radius: 72, seats: 11 },
  { radius: 88, seats: 13 },
  { radius: 104, seats: 15 },
]);
/** Resultados de exemplo (proporções de votos); cada toque mostra outro. */
const RESULTS = [
  [46, 32, 22],
  [34, 33, 33],
  [58, 25, 17],
];

function partyOf(order: number, counts: readonly number[]): number {
  let limit = 0;
  for (let party = 0; party < counts.length; party += 1) {
    limit += counts[party] ?? 0;
    if (order < limit) return party;
  }
  return counts.length - 1;
}

/**
 * Política: um hemiciclo cujas cadeiras são distribuídas proporcionalmente aos votos
 * (método dos maiores restos). A cada toque ou passagem do ponteiro, um novo resultado.
 */
export function PoliticsArt({ live }: ArtProps) {
  const [resultIndex, setResultIndex] = useState(0);
  const counts = largestRemainder(SEATS.length, RESULTS[resultIndex % RESULTS.length] ?? [1]);
  const next = () => setResultIndex((index) => index + 1);
  const events = live ? { onPointerDown: next, onPointerEnter: next } : {};

  return (
    <ArtFrame {...events}>
      {SEATS.map(({ x, y, order }) => (
        <circle
          key={order}
          cx={x}
          cy={y}
          r={5}
          className={`ta-seat ta-seat--${partyOf(order, counts)} ta-pop`}
          style={delay(order * 0.02)}
        />
      ))}
      <rect x={146} y={190} width={28} height={22} rx={2} className="ta-line ta-fill-paper" />
      <line x1={153} y1={190} x2={167} y2={190} className="ta-line ta-bold ta-ink" />
      <rect x={154} y={170} width={12} height={9} rx={1} className="ta-line ta-thin ta-fill-paper ta-ballot" />
    </ArtFrame>
  );
}
