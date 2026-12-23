import { useState, type PointerEvent } from 'react';
import { ART_HEIGHT, ART_WIDTH, type Point } from './geometry';

/**
 * Posição do ponteiro (mouse, caneta ou toque) em coordenadas da ilustração. Só
 * funciona no modo vivo; nos demais a ilustração não reage a nada. A interação é um
 * enfeite: toda informação da tela continua no texto.
 */
export function useArtPointer(enabled: boolean) {
  const [point, setPoint] = useState<Point | null>(null);

  if (!enabled) return { point: null, handlers: {} } as const;

  return {
    point,
    handlers: {
      onPointerMove: (event: PointerEvent<SVGSVGElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        setPoint({
          x: ((event.clientX - rect.left) / rect.width) * ART_WIDTH,
          y: ((event.clientY - rect.top) / rect.height) * ART_HEIGHT,
        });
      },
      onPointerLeave: () => setPoint(null),
    },
  } as const;
}
