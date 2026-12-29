import { PIXEL_COLORS, SPRITES, type SpriteName } from './sprites';

interface PixelSpriteProps {
  readonly name: SpriteName;
  /** Tamanho de cada pixel do desenho, em px de tela (inteiro = contorno nítido). */
  readonly scale?: number;
  readonly className?: string;
}

interface Drawing {
  readonly width: number;
  readonly height: number;
  readonly layers: readonly (readonly [color: string, path: string])[];
}

const cache = new Map<SpriteName, Drawing>();

/** Um `path` por cor, juntando pixels vizinhos: poucos nós no DOM mesmo no globo. */
function draw(name: SpriteName): Drawing {
  const cached = cache.get(name);
  if (cached) return cached;

  const rows: readonly string[] = SPRITES[name];
  const paths = new Map<string, string>();
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/([^.])\1*/g)) {
      const key = run[0].charAt(0);
      paths.set(key, `${paths.get(key) ?? ''}M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`);
    }
  });
  const drawing: Drawing = {
    width: Math.max(...rows.map((row) => row.length)),
    height: rows.length,
    layers: [...paths].map(([key, path]) => [PIXEL_COLORS[key] ?? 'none', path]),
  };
  cache.set(name, drawing);
  return drawing;
}

/** Desenho em pixel art, sempre decorativo: o significado está no texto ao lado. */
export function PixelSprite({ name, scale = 2, className }: PixelSpriteProps) {
  const { width, height, layers } = draw(name);
  return (
    <svg
      className={['pixel', className].filter(Boolean).join(' ')}
      viewBox={`0 0 ${width} ${height}`}
      width={width * scale}
      height={height * scale}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {layers.map(([color, path]) => (
        <path key={color} fill={color} d={path} />
      ))}
    </svg>
  );
}
