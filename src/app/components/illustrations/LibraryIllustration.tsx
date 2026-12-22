/**
 * Ilustrações editoriais próprias (D6): estante em arco e pilha de livros.
 * Traço carvão fino sobre tons da paleta, aplicados por classes (tokens em CSS),
 * sem texturas nem gradientes. Decorativas: escondidas de leitores de tela.
 */

type Tone = 'moss' | 'sage' | 'ochre' | 'sand' | 'ink' | 'paper';

/** [largura, altura, tom] de cada lombada, da esquerda para a direita. */
type Spine = readonly [number, number, Tone];

interface Shelf {
  /** y da prateleira em que os livros se apoiam. */
  readonly base: number;
  readonly spines: readonly Spine[];
  /** Livro inclinado, apoiado no último da fileira. */
  readonly leaning?: Spine;
  /** Quantidade de livros deitados no espaço livre à direita. */
  readonly lying?: number;
}

const SHELF_LEFT = 214;
const SHELF_RIGHT = 406;

const SHELVES: readonly Shelf[] = [
  {
    base: 262,
    spines: [
      [13, 44, 'moss'], [10, 40, 'sand'], [15, 48, 'ochre'], [11, 42, 'sage'], [9, 38, 'ink'],
      [14, 46, 'moss'], [11, 41, 'paper'], [13, 45, 'sage'], [17, 47, 'moss'], [10, 39, 'ochre'],
      [13, 43, 'sand'],
    ],
    leaning: [12, 44, 'sage'],
  },
  {
    base: 326,
    spines: [
      [16, 50, 'sage'], [11, 44, 'moss'], [12, 46, 'paper'], [10, 41, 'ochre'], [15, 52, 'moss'],
      [13, 47, 'sand'], [9, 40, 'ink'], [14, 49, 'sage'],
    ],
    lying: 3,
  },
  {
    base: 390,
    spines: [
      [12, 46, 'moss'], [15, 50, 'sand'], [10, 42, 'sage'], [13, 48, 'ochre'], [11, 44, 'moss'],
      [16, 52, 'paper'], [12, 45, 'sage'], [10, 41, 'moss'], [14, 49, 'sand'], [11, 43, 'ochre'],
      [13, 47, 'moss'], [10, 42, 'sage'],
    ],
  },
];

const SPINE_GAP = 1.5;

/** Posição x de cada lombada (cálculo puro, fora do render) e onde a fileira termina. */
function layoutSpines(spines: readonly Spine[]): { xs: number[]; end: number } {
  const xs: number[] = [];
  let x = SHELF_LEFT + 2;
  for (const [width] of spines) {
    xs.push(x);
    x += width + SPINE_GAP;
  }
  return { xs, end: x };
}

function ShelfRow({ shelf }: { shelf: Shelf }) {
  const { xs, end: x } = layoutSpines(shelf.spines);
  const books = shelf.spines.map(([width, height, tone], index) => {
    const left = xs[index] ?? 0;
    return (
      <g key={index}>
        <rect
          x={left}
          y={shelf.base - height}
          width={width}
          height={height}
          rx={1.5}
          className={`illus-fill-${tone} illus-stroke`}
        />
        <path
          d={`M${left + 2} ${shelf.base - height + 6}h${width - 4}M${left + 2} ${shelf.base - 7}h${width - 4}`}
          className="illus-detail"
        />
      </g>
    );
  });

  const leaning = shelf.leaning;
  // Girando em torno do canto inferior direito, o canto superior esquerdo recua
  // w·cos(a) + h·sin(a) - w: deslocamos o livro para que ele encoste na fileira.
  const angle = 16;
  const rad = (angle * Math.PI) / 180;
  const leaningX = leaning ? x + leaning[1] * Math.sin(rad) - leaning[0] * (1 - Math.cos(rad)) : 0;

  return (
    <g>
      {books}
      {leaning && (
        <rect
          x={leaningX}
          y={shelf.base - leaning[1]}
          width={leaning[0]}
          height={leaning[1]}
          rx={1.5}
          transform={`rotate(${-angle} ${leaningX + leaning[0]} ${shelf.base})`}
          className={`illus-fill-${leaning[2]} illus-stroke`}
        />
      )}
      {Array.from({ length: shelf.lying ?? 0 }, (_, index) => (
        <rect
          key={index}
          x={x + 8 + index * 3}
          y={shelf.base - 8 * (index + 1)}
          width={44 - index * 6}
          height={8}
          rx={1.5}
          className={`illus-fill-${(['ochre', 'moss', 'sand'] as const)[index % 3]} illus-stroke`}
        />
      ))}
    </g>
  );
}

/** Raios da luneta: do semicírculo central (r=36) até r=92, sempre dentro do arco. */
const LUNETTE_RAYS = [30, 60, 90, 120, 150]
  .map((degrees) => {
    const rad = (degrees * Math.PI) / 180;
    const point = (r: number) => `${(310 + r * Math.cos(rad)).toFixed(1)} ${(200 - r * Math.sin(rad)).toFixed(1)}`;
    return `M${point(36)}L${point(92)}`;
  })
  .join('');

function Bookcase() {
  return (
    <g>
      {/* Moldura em arco e fundo da estante. */}
      <path d="M188 402V150a122 122 0 0 1 244 0v252" className="illus-fill-frame illus-stroke" />
      <path d="M210 402V160a100 100 0 0 1 200 0v242" className="illus-fill-back illus-stroke" />

      {/* Luneta clássica no topo do arco. */}
      <path d="M210 200h200" className="illus-stroke" />
      <path d="M280 200a30 30 0 0 1 60 0z" className="illus-fill-frame illus-stroke" />
      <path d={LUNETTE_RAYS} className="illus-thin" />

      {/* Prateleiras. */}
      {[262, 326, 390].map((y) => (
        <path key={y} d={`M${SHELF_LEFT - 4} ${y}h${SHELF_RIGHT - SHELF_LEFT + 8}`} className="illus-shelf" />
      ))}

      {SHELVES.map((shelf) => (
        <ShelfRow key={shelf.base} shelf={shelf} />
      ))}
    </g>
  );
}

interface StackedBook {
  readonly dx: number;
  readonly width: number;
  readonly height: number;
  readonly tone: Tone;
}

/** Livros de baixo para cima; `top` (y do topo, com a base em 0) é calculado uma vez. */
const STACK: readonly (StackedBook & { readonly top: number })[] = (
  [
    { dx: 0, width: 214, height: 24, tone: 'moss' },
    { dx: 14, width: 194, height: 21, tone: 'sand' },
    { dx: 6, width: 204, height: 19, tone: 'sage' },
    { dx: 22, width: 180, height: 22, tone: 'moss' },
  ] as const satisfies readonly StackedBook[]
).reduce<(StackedBook & { top: number })[]>((placed, book) => {
  const below = placed.at(-1)?.top ?? 0;
  return [...placed, { ...book, top: below - book.height }];
}, []);

const STACK_TOP = STACK.at(-1)?.top ?? 0;

/** Pilha de livros deitados, vistos pelo corte das páginas. */
export function BookStack({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {STACK.map(({ dx, width, height, tone, top }, index) => (
        <g key={index}>
          <rect x={dx} y={top} width={width} height={height} rx={3} className={`illus-fill-${tone} illus-stroke`} />
          <rect x={dx + 8} y={top + 3} width={width - 12} height={height - 6} rx={1.5} className="illus-fill-pages" />
          {Array.from({ length: Math.floor((height - 8) / 3) }, (_, line) => (
            <path key={line} d={`M${dx + 10} ${top + 6 + line * 3}h${width - 16}`} className="illus-page" />
          ))}
        </g>
      ))}
      {/* Fita marcadora no livro do topo. */}
      <path d={`M162 ${STACK_TOP + 1}v34l5-6 5 6v-34`} className="illus-fill-ochre illus-stroke" />
    </g>
  );
}

export function LibraryIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 520 420"
      className={['illustration', className].filter(Boolean).join(' ')}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="318" cy="236" r="178" className="illus-fill-backdrop" />
      <Bookcase />
      <path d="M24 402h472" className="illus-floor" />
      <BookStack x={48} y={402} />
    </svg>
  );
}

/** Ilustração da tela final: a pilha de livros da home, em destaque, com traços de celebração. */
export function FinalIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 300 240"
      className={['illustration', className].filter(Boolean).join(' ')}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="176" cy="150" r="88" className="illus-fill-backdrop" />
      <path d="M86 112l-14-12M122 98l-4-20M158 98l6-20M194 112l14-12" className="illus-celebrate" />
      <path d="M20 224h260" className="illus-floor" />
      <BookStack x={34} y={224} />
    </svg>
  );
}
