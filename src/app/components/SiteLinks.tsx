import type { ReactNode } from 'react';
import { EXTERNAL_LINKS, type ExternalLinks } from '../links';
import { useI18n } from '../i18n/i18n';
import { Icon, type IconName } from './Icon';
import { PixelSprite } from './pixel/PixelSprite';
import type { SpriteName } from './pixel/sprites';

interface SiteLinksProps {
  readonly onOpenRules: () => void;
  readonly links?: ExternalLinks;
  /** `menu`: linha compacta no cabeçalho; `tiles`: recortes ilustrados em volta do globo da home. */
  readonly variant?: 'menu' | 'tiles';
}

const NEW_TAB = { target: '_blank', rel: 'noopener noreferrer' } as const;

/** Regras (painel interno), documentação e perfis. Links sem URL ficam ocultos (D7). */
export function SiteLinks({ onOpenRules, links = EXTERNAL_LINKS, variant = 'menu' }: SiteLinksProps) {
  const { t } = useI18n();
  const tiles = variant === 'tiles';
  const textClass = tiles ? 'link-tile' : 'text-link';

  const textContent = (sprite: SpriteName, label: string): ReactNode =>
    tiles ? (
      <>
        <PixelSprite name={sprite} scale={3} />
        <span>{label}</span>
      </>
    ) : (
      label
    );

  const profileLink = (href: string, icon: IconName, sprite: SpriteName, label: string) => (
    <li>
      <a className={tiles ? 'link-tile' : 'icon-link'} href={href} {...NEW_TAB}>
        {tiles ? (
          textContent(sprite, label)
        ) : (
          <>
            <Icon name={icon} size={18} />
            <span className="visually-hidden">{label}</span>
          </>
        )}
        <span className="visually-hidden"> {t.links.newTab}</span>
      </a>
    </li>
  );

  return (
    <nav className={`site-links site-links--${variant}`} aria-label={t.links.navLabel}>
      <ul className="site-links__text">
        <li>
          <button type="button" className={textClass} onClick={onOpenRules}>
            {textContent('info', t.links.rules)}
          </button>
        </li>
        {links.documentation && (
          <li>
            <a className={textClass} href={links.documentation} {...NEW_TAB}>
              {textContent('books', t.links.documentation)}
              <span className="visually-hidden"> {t.links.newTab}</span>
            </a>
          </li>
        )}
      </ul>
      <ul className="site-links__icons">
        {links.github && profileLink(links.github, 'github', 'computer', 'GitHub')}
        {links.linkedin && profileLink(links.linkedin, 'linkedin', 'card', 'LinkedIn')}
      </ul>
    </nav>
  );
}
