import { contentSchema, translationSchema, type Content, type Translation } from './schema';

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

/**
 * Valida a tradução de um idioma contra o catálogo: schema estrito e ids que
 * existam no catálogo (tradução órfã costuma ser id digitado errado). Não exige
 * cobertura completa: o que faltar usa o português.
 */
export function validateTranslation(content: Content, input: unknown): Translation {
  const parsed = translationSchema.safeParse(input);
  if (!parsed.success) {
    throw new ContentValidationError(
      parsed.error.issues.map((issue) => `${issue.path.join('.') || '(raiz)'}: ${issue.message}`),
    );
  }

  const known = {
    categories: new Set(content.categories.map((c) => c.id)),
    subcategories: new Set(content.categories.flatMap((c) => c.subcategories.map((s) => s.id))),
    topics: new Set(content.topics.map((t) => t.id)),
  };
  const issues: string[] = [];
  for (const group of ['categories', 'subcategories', 'topics'] as const) {
    for (const id of Object.keys(parsed.data[group])) {
      if (!known[group].has(id)) issues.push(`${group}: tradução para id inexistente "${id}"`);
    }
  }

  if (issues.length > 0) throw new ContentValidationError(issues);
  return parsed.data;
}
