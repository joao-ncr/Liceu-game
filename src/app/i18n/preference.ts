import { DEFAULT_LOCALE, isLocale, type Locale } from '../../content/locale';

/** Única preferência persistida pelo jogo (aprovada pelo PO); nenhum dado da partida. */
export const LOCALE_STORAGE_KEY = 'liceu:locale';

export type PreferenceStorage = Pick<Storage, 'getItem' | 'setItem'>;

/**
 * `localStorage` pode não existir ou lançar ao ser acessado (cookies bloqueados,
 * alguns modos privados). Nesses casos o jogo segue sem persistir: `null`.
 */
export function getBrowserStorage(): PreferenceStorage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** Idioma salvo, ou o português quando não há preferência válida (fallback seguro). */
export function readLocalePreference(storage: PreferenceStorage | null): Locale {
  if (!storage) return DEFAULT_LOCALE;
  try {
    const stored = storage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(stored) ? stored : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

/** Salva o idioma; devolve `false` se o armazenamento recusar (a troca vale só nesta sessão). */
export function writeLocalePreference(storage: PreferenceStorage | null, locale: Locale): boolean {
  if (!storage) return false;
  try {
    storage.setItem(LOCALE_STORAGE_KEY, locale);
    return true;
  } catch {
    return false;
  }
}
