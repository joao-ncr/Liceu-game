import type { Content } from './schema';

/** Índice id → nome de categorias e subcategorias, para exibir a classificação de um tema. */
export function buildNameIndex(content: Content): ReadonlyMap<string, string> {
  return new Map(
    content.categories.flatMap((category) => [
      [category.id, category.name] as const,
      ...category.subcategories.map((subcategory) => [subcategory.id, subcategory.name] as const),
    ]),
  );
}
