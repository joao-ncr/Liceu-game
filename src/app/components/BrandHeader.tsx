import type { ReactNode } from 'react';
import { Icon } from './Icon';

interface BrandHeaderProps {
  /** Conteúdo à direita: navegação na home, cronômetro durante a partida. */
  readonly children?: ReactNode;
}

/**
 * Cabeçalho comum a todas as telas. A marca não é um link de propósito: durante a
 * partida, um clique acidental abandonaria o cronômetro em andamento.
 */
export function BrandHeader({ children }: BrandHeaderProps) {
  return (
    <header className="brand-header">
      <p className="brand">
        <Icon name="book" size={26} />
        <span className="brand__name">Liceu</span>
      </p>
      {children && <div className="brand-header__aside">{children}</div>}
    </header>
  );
}
