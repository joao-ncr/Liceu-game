import { describe, expect, it } from 'vitest';
import { filterTopics } from '../core/topic-draw';
import { CATALOG, TRANSLATIONS } from './catalog';
import realContent from './data/content.json';
import realEnglish from './data/translations/en.json';
import { validateContent, validateTranslation, ContentValidationError } from './validate';

// Fixtures de teste: NÃO são o catálogo real do jogo.
const TOPIC = {
  id: 'AAA-001',
  title: 'Tema 1',
  guidance: 'Investigue o tema 1.',
  categoryId: 'cat-a',
  subcategoryId: 'sub-a1',
  difficulty: 'easy',
};

const validContent = {
  categories: [
    { id: 'cat-a', name: 'Categoria A', subcategories: [{ id: 'sub-a1', name: 'Sub A1' }] },
    { id: 'cat-b', name: 'Categoria B', subcategories: [{ id: 'sub-b1', name: 'Sub B1' }] },
  ],
  topics: [TOPIC],
};

const withTopic = (overrides: Record<string, unknown>) => ({
  ...validContent,
  topics: [{ ...TOPIC, ...overrides }],
});

function issuesOf(input: unknown): readonly string[] {
  try {
    validateContent(input);
  } catch (error) {
    if (error instanceof ContentValidationError) return error.issues;
    throw error;
  }
  throw new Error('validateContent deveria ter lançado erro');
}

describe('validateContent', () => {
  it('aceita conteúdo válido', () => {
    expect(validateContent(validContent)).toEqual(validContent);
  });

  it('aceita catálogo vazio', () => {
    expect(validateContent({ categories: [], topics: [] })).toEqual({ categories: [], topics: [] });
  });

  it('rejeita estrutura inválida', () => {
    expect(issuesOf({ categories: 'x' }).length).toBeGreaterThan(0);
    expect(issuesOf(null).length).toBeGreaterThan(0);
  });

  it('rejeita dificuldade inválida ou ausente', () => {
    expect(issuesOf(withTopic({ difficulty: 'extreme' })).join()).toContain('topics.0.difficulty');
    expect(issuesOf(withTopic({ difficulty: undefined })).join()).toContain('topics.0.difficulty');
  });

  it('rejeita tema sem direcionamento ou com textos vazios', () => {
    const issues = issuesOf(withTopic({ guidance: undefined, title: '   ' })).join();
    expect(issues).toContain('topics.0.guidance');
    expect(issues).toContain('topics.0.title');
  });

  it('rejeita campo desconhecido (ex.: erro de digitação)', () => {
    expect(issuesOf(withTopic({ guidence: 'x' })).join()).toContain('topics.0');
  });

  it('rejeita ids fora do padrão', () => {
    const input = {
      categories: [{ id: 'Cat A', name: 'A', subcategories: [{ id: 'sub_1', name: 'S' }] }],
      topics: [{ ...TOPIC, id: 'mat-1' }],
    };
    const issues = issuesOf(input).join();
    expect(issues).toContain('categories.0.id');
    expect(issues).toContain('categories.0.subcategories.0.id');
    expect(issues).toContain('topics.0.id');
  });

  it('rejeita categoria sem subcategorias', () => {
    const input = { categories: [{ id: 'cat-a', name: 'A', subcategories: [] }], topics: [] };
    expect(issuesOf(input).join()).toContain('categories.0.subcategories');
  });

  it('rejeita ids duplicados de categorias, subcategorias e temas', () => {
    const input = {
      categories: [
        validContent.categories[0],
        { id: 'cat-a', name: 'Outra', subcategories: [{ id: 'sub-a1', name: 'Repetida' }] },
      ],
      topics: [TOPIC, TOPIC],
    };
    const issues = issuesOf(input);
    expect(issues).toContain('categories: id duplicado "cat-a"');
    expect(issues).toContain('subcategories: id duplicado "sub-a1"');
    expect(issues).toContain('topics: id duplicado "AAA-001"');
  });

  it('rejeita tema com categoria inexistente', () => {
    expect(issuesOf(withTopic({ categoryId: 'nao-existe' }))).toContain(
      'topics: "AAA-001" referencia categoria inexistente "nao-existe"',
    );
  });

  it('rejeita tema com subcategoria inexistente', () => {
    expect(issuesOf(withTopic({ subcategoryId: 'nao-existe' }))).toContain(
      'topics: "AAA-001" referencia subcategoria inexistente "nao-existe"',
    );
  });

  it('rejeita subcategoria associada à categoria errada', () => {
    expect(issuesOf(withTopic({ subcategoryId: 'sub-b1' }))).toContain(
      'topics: "AAA-001" associa a subcategoria "sub-b1" à categoria "cat-a", mas ela pertence a "cat-b"',
    );
  });
});

describe('catálogo real (src/content/data/content.json)', () => {
  it('é válido segundo o schema e a integridade referencial', () => {
    expect(() => validateContent(realContent)).not.toThrow();
  });

  it('segue a taxonomia aprovada: 5 categorias com 2 subcategorias cada', () => {
    expect(CATALOG.categories.map((c) => [c.name, c.subcategories.map((s) => s.name)])).toEqual([
      ['Ciências', ['Matemática', 'Física']],
      ['Tecnologia', ['Computação', 'Engenharia']],
      ['Humanidades', ['Filosofia', 'História']],
      ['Artes e Cultura', ['Cinema', 'Arquitetura']],
      ['Sociedade', ['Economia', 'Política']],
    ]);
  });

  it('segue a distribuição editorial: 50 temas, 20 fáceis, 20 médios, 10 difíceis', () => {
    const count = (difficulty: string) => CATALOG.topics.filter((t) => t.difficulty === difficulty).length;
    expect(CATALOG.topics).toHaveLength(50);
    expect([count('easy'), count('medium'), count('hard')]).toEqual([20, 20, 10]);
  });

  it('cada subcategoria tem exatamente 2 fáceis, 2 médios e 1 difícil', () => {
    for (const subcategory of CATALOG.categories.flatMap((c) => c.subcategories)) {
      const difficulties = CATALOG.topics
        .filter((t) => t.subcategoryId === subcategory.id)
        .map((t) => t.difficulty)
        .sort();
      expect(difficulties, subcategory.id).toEqual(['easy', 'easy', 'hard', 'medium', 'medium']);
    }
  });

  it('usa um único prefixo de id por subcategoria (evita colisões entre contribuições)', () => {
    const subcategoriesByPrefix = new Map<string, Set<string>>();
    const prefixesBySubcategory = new Map<string, Set<string>>();
    for (const topic of CATALOG.topics) {
      const prefix = topic.id.slice(0, 3);
      subcategoriesByPrefix.set(prefix, (subcategoriesByPrefix.get(prefix) ?? new Set()).add(topic.subcategoryId));
      prefixesBySubcategory.set(
        topic.subcategoryId,
        (prefixesBySubcategory.get(topic.subcategoryId) ?? new Set()).add(prefix),
      );
    }
    for (const [prefix, subcategories] of subcategoriesByPrefix) expect([...subcategories], prefix).toHaveLength(1);
    for (const [subcategory, prefixes] of prefixesBySubcategory) expect([...prefixes], subcategory).toHaveLength(1);
  });

  it('integra-se ao motor de filtragem', () => {
    const hard = filterTopics(CATALOG.topics, { difficulty: 'hard', categoryIds: [], subcategoryIds: [] });
    expect(hard).toHaveLength(10);
    const physicsAndSociety = filterTopics(CATALOG.topics, {
      difficulty: 'hard',
      categoryIds: ['sociedade'],
      subcategoryIds: ['fisica'],
    });
    expect(physicsAndSociety.map((t) => t.id)).toEqual(['FIS-005', 'ECO-005', 'POL-005']);
  });
});

describe('validateTranslation', () => {
  const content = validateContent(validContent);
  const valid = {
    categories: { 'cat-a': 'Category A' },
    subcategories: { 'sub-b1': 'Sub B1' },
    topics: { 'AAA-001': { title: 'Topic 1', guidance: 'Investigate topic 1.' } },
  };

  function translationIssues(input: unknown): readonly string[] {
    try {
      validateTranslation(content, input);
    } catch (error) {
      if (error instanceof ContentValidationError) return error.issues;
      throw error;
    }
    throw new Error('validateTranslation deveria ter lançado erro');
  }

  it('aceita tradução parcial ou vazia (o restante cai para o português)', () => {
    expect(validateTranslation(content, valid)).toEqual(valid);
    expect(validateTranslation(content, { categories: {}, subcategories: {}, topics: {} }).topics).toEqual({});
  });

  it('rejeita ids que não existem no catálogo', () => {
    const issues = translationIssues({
      categories: { 'cat-x': 'X' },
      subcategories: { 'cat-a': 'Categoria no lugar de subcategoria' },
      topics: { 'AAA-999': { title: 'T', guidance: 'G' } },
    });
    expect(issues).toEqual([
      'categories: tradução para id inexistente "cat-x"',
      'subcategories: tradução para id inexistente "cat-a"',
      'topics: tradução para id inexistente "AAA-999"',
    ]);
  });

  it('rejeita textos vazios, campos faltando ou desconhecidos', () => {
    expect(translationIssues({ ...valid, categories: { 'cat-a': '  ' } })[0]).toMatch(/^categories\.cat-a:/);
    expect(translationIssues({ ...valid, topics: { 'AAA-001': { title: 'T' } } })[0]).toMatch(
      /^topics\.AAA-001\.guidance:/,
    );
    expect(
      translationIssues({ ...valid, topics: { 'AAA-001': { title: 'T', guidance: 'G', difficulty: 'easy' } } }),
    ).toHaveLength(1);
    expect(translationIssues({ categories: {}, subcategories: {} })[0]).toMatch(/^topics:/);
  });
});

describe('tradução real para o inglês (src/content/data/translations/en.json)', () => {
  const english = TRANSLATIONS.en;
  if (!english) throw new Error('tradução en ausente');

  it('é válida contra o catálogo real', () => {
    expect(() => validateTranslation(CATALOG, realEnglish)).not.toThrow();
  });

  it('traduz todas as categorias e subcategorias (usadas nos filtros)', () => {
    expect(Object.keys(english.categories).sort()).toEqual(CATALOG.categories.map((c) => c.id).sort());
    expect(Object.keys(english.subcategories).sort()).toEqual(
      CATALOG.categories.flatMap((c) => c.subcategories.map((s) => s.id)).sort(),
    );
  });

  it('a amostra de temas cobre todas as subcategorias e todas as dificuldades', () => {
    const translated = CATALOG.topics.filter((t) => t.id in english.topics);
    const subcategories = new Set(translated.map((t) => t.subcategoryId));
    const difficulties = new Set(translated.map((t) => t.difficulty));
    expect(subcategories.size).toBe(10);
    expect([...difficulties].sort()).toEqual(['easy', 'hard', 'medium']);
  });

  it('segue a convenção editorial: direcionamento começa com "Investigate"', () => {
    for (const [id, topic] of Object.entries(english.topics)) expect(topic.guidance, id).toMatch(/^Investigate /);
  });
});
