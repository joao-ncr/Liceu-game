/** Segmentos acesos por dígito, na ordem a–g de um visor de sete segmentos. */
const LIT: Readonly<Record<string, string>> = {
  '0': 'abcdef',
  '1': 'bc',
  '2': 'abdeg',
  '3': 'abcdg',
  '4': 'bcfg',
  '5': 'acdfg',
  '6': 'acdefg',
  '7': 'abc',
  '8': 'abcdefg',
  '9': 'abcdfg',
};

/** Contorno de cada segmento em um dígito de 12×22. */
const SEGMENTS: Readonly<Record<string, string>> = {
  a: 'M2 0h8l-2 3H4z',
  b: 'M12 1v9l-1.5 1L9 9.5v-6z',
  c: 'M12 21v-9l-1.5-1L9 12.5v6z',
  d: 'M2 22h8l-2-3H4z',
  e: 'M0 21v-9l1.5-1L3 12.5v6z',
  f: 'M0 1v9l1.5 1L3 9.5v-6z',
  g: 'M2 11l1.5-1.5h5L10 11l-1.5 1.5h-5z',
};

const DIGIT_ADVANCE = 16;
const COLON_ADVANCE = 8;

/**
 * Desenha um horário já formatado ("09:42") como visor de LEDs. Só apresentação: o
 * texto equivalente, lido por tecnologias assistivas, fica em `StageTimer`.
 */
export function SegmentClock({ value }: { value: string }) {
  const characters = [...value];
  const advance = (character: string) => (character === ':' ? COLON_ADVANCE : DIGIT_ADVANCE);
  const offsets = characters.map((_, index) =>
    characters.slice(0, index).reduce((total, character) => total + advance(character), 0),
  );
  const width = characters.reduce((total, character) => total + advance(character), 0) - 4;

  return (
    <svg className="segments" viewBox={`0 0 ${width} 22`} aria-hidden="true" focusable="false">
      {characters.map((character, index) => (
        <g key={index} transform={`translate(${offsets[index]} 0)`}>
          {character === ':' ? (
            <path className="segments__on" d="M0.5 6h3v3h-3zM0.5 13h3v3h-3z" />
          ) : (
            Object.entries(SEGMENTS).map(([segment, path]) => (
              <path
                key={segment}
                d={path}
                className={LIT[character]?.includes(segment) ? 'segments__on' : 'segments__off'}
              />
            ))
          )}
        </g>
      ))}
    </svg>
  );
}
