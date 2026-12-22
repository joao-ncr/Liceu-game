import type { Locale } from '../../content/locale';

/**
 * Atributo `lang` só para trechos em idioma diferente do documento (ex.: tema
 * ainda sem tradução): leitores de tela trocam a pronúncia apenas ali.
 */
export function langIfDifferent(textLang: Locale, documentLang: Locale): Locale | undefined {
  return textLang === documentLang ? undefined : textLang;
}
