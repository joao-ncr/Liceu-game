import { PixelSprite } from './pixel/PixelSprite';
import type { SpriteName } from './pixel/sprites';

/**
 * Figura em pixel art das telas de transição, com traços de destaque dos lados.
 * Puramente decorativa: o significado está no título ao lado.
 */
export function Emblem({ sprite }: { sprite: SpriteName }) {
  return (
    <span className="emblem" aria-hidden="true">
      <svg className="emblem__rays" viewBox="0 0 192 112" focusable="false">
        <path d="M22 26l22 12M12 56h26M22 86l22-12M170 26l-22 12M180 56h-26M170 86l-22-12" />
      </svg>
      <PixelSprite name={sprite} scale={5} />
    </span>
  );
}
