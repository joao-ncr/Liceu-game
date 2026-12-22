import { Icon, type IconName } from './Icon';

interface EmblemProps {
  readonly icon: IconName;
  /** `filled`: selo verde-musgo (conclusões); `plain`: símbolo de traço (etapa em andamento). */
  readonly variant?: 'filled' | 'plain';
}

/**
 * Símbolo minimalista das telas funcionais, com três traços de cada lado como na
 * referência visual. Puramente decorativo: o significado está no título ao lado.
 */
export function Emblem({ icon, variant = 'filled' }: EmblemProps) {
  return (
    <span className={`emblem emblem--${variant}`} aria-hidden="true">
      <svg className="emblem__rays" viewBox="0 0 120 56" focusable="false">
        <path d="M14 14l10 5M10 28h12M14 42l10-5M106 14l-10 5M110 28H98M106 42l-10-5" />
      </svg>
      <span className="emblem__core">
        <Icon name={icon} size={variant === 'filled' ? 30 : 40} />
      </span>
    </span>
  );
}
