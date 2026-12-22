import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { LanguageSwitch } from './LanguageSwitch';

interface BrandHeaderProps {
  /** Conteúdo à direita, antes do idioma: navegação na home, cronômetro durante a partida. */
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
      <div className="brand-header__aside">
        {children}
        <LanguageSwitch />
      </div>
    </header>
  );
}
