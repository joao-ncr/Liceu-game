import rawContent from './data/content.json';
import { validateContent } from './validate';

/**
 * Catálogo validado na carga: dado inválido falha imediatamente, com a lista de
 * problemas, em vez de chegar ao sorteio.
 */
export const CATALOG = validateContent(rawContent);
