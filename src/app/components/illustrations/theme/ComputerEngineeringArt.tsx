import { useState } from 'react';
import { ArtFrame, delay, type ArtProps } from './ArtFrame';
import { halfAdder, inputsAt, type Bit } from './geometry';

const wire = (on: Bit) => `ta-line ${on ? 'ta-wire--on ta-flow' : 'ta-thin ta-ink'}`;

function Lamp({ x, y, on, id }: { x: number; y: number; on: Bit; id: string }) {
  return (
    <g>
      {on === 1 && (
        <circle
          cx={x}
          cy={y}
          r={17}
          className="ta-line ta-thin ta-accent ta-pulse"
          style={{ transformOrigin: `${x}px ${y}px` }}
        />
      )}
      <circle
        cx={x}
        cy={y}
        r={11}
        className={`ta-line ta-lamp${on ? ' ta-lamp--on' : ''} ta-pop`}
        data-lamp={id}
        data-on={on}
        style={delay(0.6)}
      />
    </g>
  );
}

/**
 * Engenharia da Computação: um meio-somador. Duas entradas passam por uma porta XOR
 * (soma) e uma AND (vai-um); cada toque ou passagem do ponteiro avança a tabela-verdade.
 */
export function ComputerEngineeringArt({ live }: ArtProps) {
  const [step, setStep] = useState(1);
  const { a, b } = inputsAt(step);
  const { sum, carry } = halfAdder(a, b);
  const next = () => setStep((value) => value + 1);
  const events = live ? { onPointerDown: next, onPointerEnter: next } : {};

  return (
    <ArtFrame {...events}>
      {/* O circuito ocupa x 26–265 e y 75–181: deslocado para o centro do círculo. */}
      <g transform="translate(14 -8)">
        <path d="M61 84H96M96 84V88H144" className={wire(a)} />
        <path d="M96 84V157H140" className={wire(a)} />
        <path d="M61 156H112M112 156V104H144" className={wire(b)} />
        <path d="M112 156V171H140" className={wire(b)} />
        <circle cx={96} cy={84} r={2.6} className="ta-fill-ink" />
        <circle cx={112} cy={156} r={2.6} className="ta-fill-ink" />

        <path d="M184 96H237" className={wire(sum)} />
        <path d="M174 164H237" className={wire(carry)} />

        <path
          d="M142 80Q154 96 142 112Q170 112 184 96Q170 80 142 80Z"
          pathLength={1}
          className="ta-line ta-fill-paper ta-draw"
        />
        <path d="M135 80Q147 96 135 112" className="ta-line" />
        <path d="M140 150H160A14 14 0 0 1 160 178H140Z" pathLength={1} className="ta-line ta-fill-paper ta-draw" />

        {[
          { y: 84, on: a, id: 'a' },
          { y: 156, on: b, id: 'b' },
        ].map(({ y, on, id }) => (
          <g key={id}>
            <path d={`M26 ${y}H43`} className="ta-line ta-thin ta-ink" />
            <rect
              x={43}
              y={y - 9}
              width={18}
              height={18}
              rx={3}
              className={`ta-line ta-lamp${on ? ' ta-lamp--on' : ''} ta-pop`}
              data-input={id}
              data-on={on}
            />
          </g>
        ))}

        <Lamp x={248} y={96} on={sum} id="sum" />
        <Lamp x={248} y={164} on={carry} id="carry" />
      </g>
    </ArtFrame>
  );
}
