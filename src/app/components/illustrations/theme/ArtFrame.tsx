import type { CSSProperties, PointerEventHandler, ReactNode } from 'react';
import { ART_HEIGHT, ART_WIDTH } from './geometry';

/** Propriedades comuns às ilustrações: `live` liga animação ambiente e interação. */
export interface ArtProps {
  readonly live: boolean;
}

interface ArtFrameProps {
  readonly children: ReactNode;
  readonly onPointerMove?: PointerEventHandler<SVGSVGElement>;
  readonly onPointerLeave?: PointerEventHandler<SVGSVGElement>;
  readonly onPointerEnter?: PointerEventHandler<SVGSVGElement>;
  readonly onPointerDown?: PointerEventHandler<SVGSVGElement>;
}

/** Atraso de animação por elemento (escalonamento), lido pelo CSS como `--ta-delay`. */
export function delay(seconds: number): CSSProperties {
  return { '--ta-delay': `${seconds.toFixed(2)}s` } as CSSProperties;
}

/**
 * Moldura comum: mesma área de desenho, o círculo de fundo da identidade e nenhum
 * significado para tecnologias assistivas (o texto da tela já diz tudo).
 */
export function ArtFrame({ children, ...pointer }: ArtFrameProps) {
  return (
    <svg
      className="theme-art__svg"
      viewBox={`0 0 ${ART_WIDTH} ${ART_HEIGHT}`}
      aria-hidden="true"
      focusable="false"
      {...pointer}
    >
      <circle className="ta-backdrop" cx={ART_WIDTH / 2} cy={ART_HEIGHT / 2} r={108} />
      {children}
    </svg>
  );
}
