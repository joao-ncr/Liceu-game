import { ArtFrame, delay, type ArtProps } from './ArtFrame';
import { ART_WIDTH, clamp } from './geometry';
import { useArtPointer } from './use-art-pointer';

const FRAMES = 8;
const STILL_FRAME = 2;
/** Altura relativa da bola em cada quadro: cai, quica e volta a subir. */
const height = (frame: number) => Math.abs(Math.cos((Math.PI * frame) / FRAMES));
const frameX = (frame: number) => 30 + frame * 33;

function PreviewBall({ frame, className, style }: { frame: number; className?: string; style?: object }) {
  return (
    <circle
      cx={160 + (frame - 3.5) * 9}
      cy={44 + (1 - height(frame)) * 71}
      r={9}
      className={['ta-fill-ochre', className].filter(Boolean).join(' ')}
      style={style}
    />
  );
}

/**
 * Cinema: uma tira de filme com oito quadros de uma bola quicando e a "tela" que os
 * mostra em sequência. Arrastando o ponteiro sobre a ilustração, você mesmo passa os
 * quadros e cria o movimento.
 */
export function CinemaArt({ live }: ArtProps) {
  const { point, handlers } = useArtPointer(live);
  const scrubbed = point ? clamp(Math.floor((point.x / ART_WIDTH) * FRAMES), 0, FRAMES - 1) : null;
  const autoplay = live && scrubbed === null;
  const shown = scrubbed ?? STILL_FRAME;

  return (
    <ArtFrame {...handlers}>
      <path d="M150 138L56 168h208l-94-30z" className="ta-fill-ochre ta-faint" />
      <rect x={92} y={26} width={136} height={112} rx={6} className="ta-line ta-fill-paper" />
      <line x1={100} y1={124} x2={220} y2={124} className="ta-line ta-thin ta-soft" />
      {autoplay
        ? Array.from({ length: FRAMES }, (_, frame) => (
            <PreviewBall key={frame} frame={frame} className={`ta-frame ta-frame--${frame}`} style={delay(frame / FRAMES)} />
          ))
        : <PreviewBall frame={shown} />}

      <rect x={22} y={166} width={276} height={54} rx={4} className="ta-fill-ink" />
      {Array.from({ length: 16 }, (_, hole) => (
        <g key={hole} className="ta-fill-paper">
          <rect x={28 + hole * 17} y={169} width={7} height={4} rx={1} />
          <rect x={28 + hole * 17} y={213} width={7} height={4} rx={1} />
        </g>
      ))}
      {Array.from({ length: FRAMES }, (_, frame) => (
        <g key={frame}>
          <rect x={frameX(frame)} y={177} width={30} height={32} className="ta-fill-paper" />
          {autoplay ? (
            <g className={`ta-frame ta-frame--${frame}`} style={delay(frame / FRAMES)}>
              <rect x={frameX(frame)} y={177} width={30} height={32} className="ta-frame-mark" />
            </g>
          ) : (
            frame === shown && <rect x={frameX(frame)} y={177} width={30} height={32} className="ta-frame-mark" />
          )}
          <circle cx={frameX(frame) + 15} cy={183 + (1 - height(frame)) * 19} r={3.4} className="ta-fill-ochre" />
          <line x1={frameX(frame) + 3} y1={206} x2={frameX(frame) + 27} y2={206} className="ta-line ta-hair ta-soft" />
        </g>
      ))}
    </ArtFrame>
  );
}
