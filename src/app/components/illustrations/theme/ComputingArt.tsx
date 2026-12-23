import { useState } from 'react';
import { ArtFrame, delay, type ArtProps } from './ArtFrame';
import type { Point } from './geometry';

const NODES: Readonly<Record<string, Point>> = {
  A: { x: 48, y: 120 },
  B: { x: 108, y: 62 },
  C: { x: 108, y: 178 },
  D: { x: 168, y: 120 },
  E: { x: 228, y: 62 },
  F: { x: 228, y: 178 },
  G: { x: 284, y: 120 },
};
const EDGES = ['AB', 'AC', 'BD', 'CD', 'BE', 'DE', 'DF', 'CF', 'EG', 'FG'];
/** Caminhos possíveis de A até G: a mesma mensagem pode seguir rotas diferentes. */
const ROUTES = ['ABEG', 'ACFG', 'ABDFG', 'ACDEG'];

function onRoute(edge: string, route: string): boolean {
  for (let i = 0; i < route.length - 1; i += 1) {
    const hop = route.slice(i, i + 2);
    if (hop === edge || hop === [...edge].reverse().join('')) return true;
  }
  return false;
}

function node(id: string): Point {
  const found = NODES[id];
  if (!found) throw new Error(`nó desconhecido: ${id}`);
  return found;
}

/** Computação: uma rede em que o "pacote" escolhe outra rota a cada toque ou passagem do ponteiro. */
export function ComputingArt({ live }: ArtProps) {
  const [routeIndex, setRouteIndex] = useState(0);
  const route = ROUTES[routeIndex % ROUTES.length] ?? 'ABEG';
  const nextRoute = () => setRouteIndex((index) => index + 1);
  const events = live ? { onPointerDown: nextRoute, onPointerEnter: nextRoute } : {};

  return (
    <ArtFrame {...events}>
      {EDGES.map((edge) => {
        const from = node(edge.charAt(0));
        const to = node(edge.charAt(1));
        return (
          <g key={edge}>
            <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} className="ta-line ta-thin ta-soft" />
            {onRoute(edge, route) && (
              <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} className="ta-line ta-accent ta-bold ta-flow" />
            )}
          </g>
        );
      })}
      {Object.entries(NODES).map(([id, { x, y }], index) => (
        <circle
          key={id}
          cx={x}
          cy={y}
          r={id === 'A' || id === 'G' ? 12 : 9}
          className={['ta-line', 'ta-pop', route.includes(id) ? 'ta-fill-tint' : 'ta-fill-paper'].join(' ')}
          style={delay(0.08 * index)}
        />
      ))}
      <text className="ta-label" x={48} y={121} fontSize={10} textAnchor="middle" dominantBaseline="central">
        01
      </text>
      <text className="ta-label" x={284} y={121} fontSize={10} textAnchor="middle" dominantBaseline="central">
        10
      </text>
    </ArtFrame>
  );
}
