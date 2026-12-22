import rawContent from './data/content.json';
import rawEnglish from './data/translations/en.json';
import type { Translations } from './localize';
import { validateContent, validateTranslation } from './validate';

/**
 * Catálogo validado na carga: dado inválido falha imediatamente, com a lista de
 * problemas, em vez de chegar ao sorteio.
 */
export const CATALOG = validateContent(rawContent);

/** Traduções do catálogo por idioma (o português é o próprio CATALOG). */
export const TRANSLATIONS: Translations = {
  en: validateTranslation(CATALOG, rawEnglish),
};
