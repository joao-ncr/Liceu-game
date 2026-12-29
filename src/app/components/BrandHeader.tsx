import type { ReactNode } from 'react';
import { useI18n } from '../i18n/i18n';
import type { Messages } from '../i18n/pt-BR';
import { LanguageSwitch } from './LanguageSwitch';
import { PixelSprite } from './pixel/PixelSprite';

interface BrandHeaderProps {
  /** Tela atual: escolhe o título e o endereço da janela. */
  readonly page?: keyof Messages['window'];
  /** Conteúdo à direita, antes do idioma: navegação na preparação, cronômetro durante a partida. */
  readonly children?: ReactNode;
}

/**
 * Cabeçalho comum a todas as telas, desenhado como janela de navegador antigo. Título,
 * endereço e botões da janela são cenário (sem ação e escondidos de leitores de tela).
 * A marca não é um link de propósito: durante a partida, um clique acidental
 * abandonaria o cronômetro em andamento.
 */
export function BrandHeader({ page = 'home', children }: BrandHeaderProps) {
  const { t } = useI18n();
  const { title, address } = t.window[page];

  return (
    <header className="brand-header">
      <div className="titlebar" aria-hidden="true">
        <span className="titlebar__text">{title}</span>
        <span className="titlebar__controls">
          <span />
          <span />
          <span />
        </span>
      </div>
      <div className="brand-header__toolbar">
        <p className="brand">
          <PixelSprite name="book" />
          <span className="brand__name">Liceu</span>
        </p>
        <span className="address" aria-hidden="true">
          {address}
        </span>
        <div className="brand-header__aside">
          {children}
          <LanguageSwitch />
        </div>
      </div>
    </header>
  );
}
