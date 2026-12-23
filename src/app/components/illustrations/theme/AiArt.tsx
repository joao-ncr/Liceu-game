import { ArtFrame, delay, type ArtProps } from './ArtFrame';
import { forwardPass, NETWORK_WEIGHTS } from './geometry';
import { useArtPointer } from './use-art-pointer';

const INPUT_Y = [76, 120, 164];
const HIDDEN_Y = [54, 98, 142, 186];
const OUTPUT_Y = [98, 142];
const X = { input: 76, hidden: 160, output: 244 };

function nearestInput(y: number): number {
  return INPUT_Y.reduce((best, inputY, i) => (Math.abs(inputY - y) < Math.abs((INPUT_Y[best] ?? 0) - y) ? i : best), 0);
}

/**
 * Inteligência Artificial: uma rede neural pequena. O ponteiro escolhe qual entrada fica
 * ativa; o sinal percorre só as ligações de peso positivo e acende uma das saídas.
 */
export function AiArt({ live }: ArtProps) {
  const { point, handlers } = useArtPointer(live);
  const active = point ? nearestInput(point.y) : 0;
  const { hidden, winner } = forwardPass(active);

  return (
    <ArtFrame {...handlers}>
      {NETWORK_WEIGHTS.hidden.map((row, h) =>
        row.map((weight, i) => {
          const on = i === active && weight > 0 && (hidden[h] ?? 0) > 0;
          return (
            <line
              key={`ih${h}${i}`}
              x1={X.input}
              y1={INPUT_Y[i]}
              x2={X.hidden}
              y2={HIDDEN_Y[h]}
              className={`ta-line ${on ? 'ta-edge--on ta-flow' : 'ta-thin ta-soft ta-faint'}`}
            />
          );
        }),
      )}
      {NETWORK_WEIGHTS.output.map((row, o) =>
        row.map((weight, h) => {
          const on = o === winner && weight > 0 && (hidden[h] ?? 0) > 0;
          return (
            <line
              key={`ho${o}${h}`}
              x1={X.hidden}
              y1={HIDDEN_Y[h]}
              x2={X.output}
              y2={OUTPUT_Y[o]}
              className={`ta-line ${on ? 'ta-edge--on ta-flow' : 'ta-thin ta-soft ta-faint'}`}
            />
          );
        }),
      )}
      {INPUT_Y.map((y, i) => (
        <g key={`in${i}`}>
          <line x1={34} y1={y} x2={X.input - 14} y2={y} className="ta-line ta-thin" />
          <circle
            cx={X.input}
            cy={y}
            r={11}
            className={`ta-line ta-neuron${i === active ? ' ta-neuron--on' : ''} ta-pop`}
            style={delay(i * 0.08)}
          />
        </g>
      ))}
      {HIDDEN_Y.map((y, h) => (
        <circle
          key={`hd${h}`}
          cx={X.hidden}
          cy={y}
          r={11}
          className={`ta-line ta-neuron${(hidden[h] ?? 0) > 0 ? ' ta-neuron--lit' : ''} ta-pop`}
          style={delay(0.3 + h * 0.08)}
        />
      ))}
      {OUTPUT_Y.map((y, o) => (
        <g key={`out${o}`}>
          {o === winner && <circle cx={X.output} cy={y} r={18} className="ta-line ta-thin ta-accent ta-pulse" style={{ transformOrigin: `${X.output}px ${y}px` }} />}
          <circle
            cx={X.output}
            cy={y}
            r={11}
            className={`ta-line ta-neuron${o === winner ? ' ta-neuron--on' : ''} ta-pop`}
            data-output={o}
            data-winner={o === winner ? 'true' : 'false'}
            style={delay(0.65 + o * 0.08)}
          />
          <path d={`M${X.output + 14} ${y}H286`} className="ta-line ta-thin" />
        </g>
      ))}
    </ArtFrame>
  );
}
