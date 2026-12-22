import { contentSchema, type Content } from './schema';

export class ContentValidationError extends Error {
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super(`Conteúdo inválido:\n- ${issues.join('\n- ')}`);
    this.name = 'ContentValidationError';
    this.issues = issues;
  }
}

function findDuplicates(ids: readonly string[]): string[] {
  const seen = new Set<string>();
  const duplicated = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) duplicated.add(id);
    seen.add(id);
  }
  return [...duplicated];
}

/**
 * Valida a estrutura (schema) e a integridade referencial do catálogo.
 * Lança ContentValidationError listando TODOS os problemas encontrados.
 */
export function validateContent(input: unknown): Content {
  const parsed = contentSchema.safeParse(input);
  if (!parsed.success) {
    throw new ContentValidationError(
      parsed.error.issues.map((issue) => `${issue.path.join('.') || '(raiz)'}: ${issue.message}`),
    );
  }

  const { categories, topics } = parsed.data;
  const issues: string[] = [];

  // Subcategoria → categoria dona: base da integridade referencial dos temas.
  const subcategoryOwner = new Map<string, string>();
  for (const category of categories) {
    for (const subcategory of category.subcategories) {
      subcategoryOwner.set(subcategory.id, category.id);
    }
  }

  const idGroups = {
    categories: categories.map((c) => c.id),
    subcategories: categories.flatMap((c) => c.subcategories.map((s) => s.id)),
    topics: topics.map((t) => t.id),
  };
  for (const [group, ids] of Object.entries(idGroups)) {
    for (const id of findDuplicates(ids)) issues.push(`${group}: id duplicado "${id}"`);
  }

  const categoryIds = new Set(idGroups.categories);
  for (const topic of topics) {
    if (!categoryIds.has(topic.categoryId)) {
      issues.push(`topics: "${topic.id}" referencia categoria inexistente "${topic.categoryId}"`);
    }
    const owner = subcategoryOwner.get(topic.subcategoryId);
    if (owner === undefined) {
      issues.push(`topics: "${topic.id}" referencia subcategoria inexistente "${topic.subcategoryId}"`);
    } else if (owner !== topic.categoryId) {
      issues.push(
        `topics: "${topic.id}" associa a subcategoria "${topic.subcategoryId}" à categoria "${topic.categoryId}", mas ela pertence a "${owner}"`,
      );
    }
  }

  if (issues.length > 0) throw new ContentValidationError(issues);
  return parsed.data;
}
