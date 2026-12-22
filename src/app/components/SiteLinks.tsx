import { EXTERNAL_LINKS, type ExternalLinks } from '../links';
import { useI18n } from '../i18n/i18n';
import { Icon } from './Icon';

interface SiteLinksProps {
  readonly onOpenRules: () => void;
  readonly links?: ExternalLinks;
}

const NEW_TAB = { target: '_blank', rel: 'noopener noreferrer' } as const;

/** Regras (painel interno), documentação e perfis. Links sem URL ficam ocultos (D7). */
export function SiteLinks({ onOpenRules, links = EXTERNAL_LINKS }: SiteLinksProps) {
  const { t } = useI18n();
  return (
    <nav className="site-links" aria-label={t.links.navLabel}>
      <ul className="site-links__text">
        <li>
          <button type="button" className="text-link" onClick={onOpenRules}>
            {t.links.rules}
          </button>
        </li>
        {links.documentation && (
          <li>
            <a className="text-link" href={links.documentation} {...NEW_TAB}>
              {t.links.documentation}
              <span className="visually-hidden"> {t.links.newTab}</span>
            </a>
          </li>
        )}
      </ul>
      <ul className="site-links__icons">
        {links.github && (
          <li>
            <a className="icon-link" href={links.github} {...NEW_TAB}>
              <Icon name="github" size={20} />
              <span className="visually-hidden">GitHub {t.links.newTab}</span>
            </a>
          </li>
        )}
        {links.linkedin && (
          <li>
            <a className="icon-link" href={links.linkedin} {...NEW_TAB}>
              <Icon name="linkedin" size={19} />
              <span className="visually-hidden">LinkedIn {t.links.newTab}</span>
            </a>
          </li>
        )}
      </ul>
    </nav>
  );
}
