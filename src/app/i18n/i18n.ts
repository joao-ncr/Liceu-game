import { createContext, useContext } from 'react';
import { DEFAULT_LOCALE, type Locale } from '../../content/locale';
import { EN } from './en';
import { PT_BR, type Messages } from './pt-BR';

export const MESSAGES: Readonly<Record<Locale, Messages>> = { 'pt-BR': PT_BR, en: EN };

/** Nome de cada idioma nele mesmo: o jogador reconhece o seu mesmo sem ler o atual. */
export const LOCALE_NAMES: Readonly<Record<Locale, { short: string; native: string }>> = {
  'pt-BR': { short: 'PT', native: 'Português (Brasil)' },
  en: { short: 'EN', native: 'English' },
};

export interface I18n {
  readonly locale: Locale;
  readonly t: Messages;
  readonly setLocale: (locale: Locale) => void;
}

export const I18nContext = createContext<I18n>({
  locale: DEFAULT_LOCALE,
  t: MESSAGES[DEFAULT_LOCALE],
  setLocale: () => {
    throw new Error('setLocale usado fora do I18nContext');
  },
});

/** Idioma atual, seus textos e a troca de idioma. */
export function useI18n(): I18n {
  return useContext(I18nContext);
}
