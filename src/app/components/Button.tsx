import type { ButtonHTMLAttributes } from 'react';
import { Icon, type IconName } from './Icon';

type ButtonVariant = 'primary' | 'secondary' | 'quiet';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  /** Ícone decorativo após o rótulo (ex.: seta de avanço). */
  readonly trailingIcon?: IconName;
  /** Ícone decorativo antes do rótulo (ex.: seta de voltar). */
  readonly leadingIcon?: IconName;
}

export function Button({
  variant = 'primary',
  trailingIcon,
  leadingIcon,
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={['button', `button--${variant}`, className].filter(Boolean).join(' ')}
      {...rest}
    >
      {leadingIcon && <Icon name={leadingIcon} size={18} />}
      <span>{children}</span>
      {trailingIcon && <Icon name={trailingIcon} size={18} />}
    </button>
  );
}
