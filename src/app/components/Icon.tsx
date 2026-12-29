import type { ReactNode } from 'react';

/**
 * Símbolos minimalistas das telas funcionais: traço único, herdam a cor do texto
 * (currentColor) e são decorativos por padrão — o significado fica no texto ao lado.
 */

const STROKE_ICONS = {
  'arrow-right': <path d="M5 12h14m-5-5 5 5-5 5" />,
  'arrow-left': <path d="M19 12H5m5-5-5 5 5 5" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  filter: <path d="M4 5.5h16l-6 7v5l-4 1.5v-6.5z" />,
  'chevron-down': <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />,
  refresh: (
    <>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
      <path d="M19.5 4.5v4h-4" />
    </>
  ),
  close: <path d="m6.5 6.5 11 11m0-11-11 11" />,
  pen: <path d="M5 19.5 6 15 15.5 5.5l3 3L9 18zM13.5 7.5l3 3" />,
  board: (
    <>
      <rect x="3.5" y="4.5" width="17" height="11" rx="1.5" />
      <path d="M12 15.5V20m-4 0h8" />
    </>
  ),
  share: <path d="M12 4v11M8 8l4-4 4 4M5.5 12.5v7h13v-7" />,
} satisfies Record<string, ReactNode>;

/** Marcas preenchidas (GitHub e LinkedIn), usadas apenas nos links para os perfis. */
const FILLED_ICONS = {
  github: {
    viewBox: '0 0 24 24',
    path: 'M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3',
  },
  linkedin: {
    viewBox: '3 3 18 18',
    path: 'M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.85 1.64-1.71 3.37-1.71 3.6 0 4.27 2.37 4.27 5.46zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13M7.12 20.45H3.56V9h3.56z',
  },
} as const;

export type IconName = keyof typeof STROKE_ICONS | keyof typeof FILLED_ICONS;

interface IconProps {
  readonly name: IconName;
  readonly size?: number;
  readonly className?: string;
}

export function Icon({ name, size = 20, className }: IconProps) {
  const common = {
    width: size,
    height: size,
    className: ['icon', className].filter(Boolean).join(' '),
    'aria-hidden': true,
    focusable: false,
  } as const;

  if (name === 'github' || name === 'linkedin') {
    const { viewBox, path } = FILLED_ICONS[name];
    return (
      <svg {...common} viewBox={viewBox} fill="currentColor">
        <path d={path} />
      </svg>
    );
  }

  return (
    <svg
      {...common}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {STROKE_ICONS[name]}
    </svg>
  );
}
