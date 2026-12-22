/**
 * Idiomas suportados. O português (pt-BR) é o idioma de origem: todo conteúdo
 * existe nele, e é o fallback seguro para qualquer texto sem tradução.
 */
export const LOCALES = ['pt-BR', 'en'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'pt-BR';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}
