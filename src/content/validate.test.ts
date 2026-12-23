import { describe, expect, it } from 'vitest';
import { filterTopics } from '../core/topic-draw';
import { CATALOG, TRANSLATIONS } from './catalog';
import realContent from './data/content.json';
import realEnglish from './data/translations/en.json';
import { validateContent, validateTranslation, ContentValidationError } from './validate';

// Faixa editorial das curiosidades (CLAUDE.md §9 e docs/conteudo.md): verificada só no catálogo
// real, não no schema, para não impedir rascunhos em fixtures ou contribuições em revisão.
const CURIOSITY_MIN_WORDS = 30;
const CURIOSITY_MAX_WORDS = 70;
const countWords = (text: string): number => text.trim().split(/\s+/).length;

// Taxonomia aprovada pelo PO (CLAUDE.md, regra 5). Ampliar o catálogo exige mudar esta lista com a
// aprovação do PO; os totais esperados derivam dela (10 temas por subcategoria: 4 fáceis, 4 médios, 2 difíceis).
const APPROVED_TAXONOMY = [
  ['Ciências', ['Matemática', 'Física', 'Química', 'Biologia']],
  ['Tecnologia', ['Computação', 'Engenharia', 'Inteligência Artificial', 'Engenharia da Computação']],
  ['Humanidades', ['Filosofia', 'História', 'Cortes e Dinastias', 'Brasil']],
  ['Artes e Cultura', ['Cinema', 'Arquitetura', 'Moda']],
  ['Sociedade', ['Economia', 'Política']],
] as const;
const TOPICS_PER_SUBCATEGORY = 10;
const SUBCATEGORY_COUNT = APPROVED_TAXONOMY.reduce((total, [, subcategories]) => total + subcategories.length, 0);

// Fixtures de teste: NÃO são o catálogo real do jogo.
const TOPIC = {
  id: 'AAA-001',
  title: 'Tema 1',
  guidance: 'Investigue o tema 1.',
  curiosity: 'Curiosidade do tema 1.',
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

  it('rejeita tema sem curiosidade ou com curiosidade vazia', () => {
    expect(issuesOf(withTopic({ curiosity: undefined })).join()).toContain('topics.0.curiosity');
    expect(issuesOf(withTopic({ curiosity: '  ' })).join()).toContain('topics.0.curiosity');
  });

  it('aceita fonte opcional com rótulo e endereço https', () => {
    const source = { label: 'Fonte', url: 'https://example.org/artigo' };
    expect(validateContent(withTopic({ source })).topics[0]?.source).toEqual(source);
  });

  it('rejeita fonte sem https, sem rótulo ou com campo desconhecido', () => {
    expect(issuesOf(withTopic({ source: { label: 'F', url: 'http://example.org' } })).join()).toContain(
      'topics.0.source.url',
    );
    expect(issuesOf(withTopic({ source: { label: 'F', url: 'javascript:alert(1)' } })).join()).toContain(
      'topics.0.source.url',
    );
    expect(issuesOf(withTopic({ source: { label: ' ', url: 'https://example.org' } })).join()).toContain(
      'topics.0.source.label',
    );
    expect(issuesOf(withTopic({ source: { label: 'F', url: 'https://example.org', x: 1 } })).join()).toContain(
      'topics.0.source',
    );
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

  it('segue a taxonomia aprovada pelo PO', () => {
    expect(CATALOG.categories.map((c) => [c.name, c.subcategories.map((s) => s.name)])).toEqual(APPROVED_TAXONOMY);
  });

  it(`segue a distribuição editorial: ${TOPICS_PER_SUBCATEGORY} temas por subcategoria (4 fáceis, 4 médios, 2 difíceis)`, () => {
    const count = (difficulty: string) => CATALOG.topics.filter((t) => t.difficulty === difficulty).length;
    expect(CATALOG.topics).toHaveLength(SUBCATEGORY_COUNT * TOPICS_PER_SUBCATEGORY);
    expect([count('easy'), count('medium'), count('hard')]).toEqual([
      SUBCATEGORY_COUNT * 4,
      SUBCATEGORY_COUNT * 4,
      SUBCATEGORY_COUNT * 2,
    ]);
  });

  it('cada categoria tem 10 temas por subcategoria', () => {
    for (const category of CATALOG.categories) {
      expect(CATALOG.topics.filter((t) => t.categoryId === category.id), category.id).toHaveLength(
        category.subcategories.length * TOPICS_PER_SUBCATEGORY,
      );
    }
  });

  it('cada subcategoria tem exatamente 4 fáceis, 4 médios e 2 difíceis', () => {
    for (const subcategory of CATALOG.categories.flatMap((c) => c.subcategories)) {
      const difficulties = CATALOG.topics
        .filter((t) => t.subcategoryId === subcategory.id)
        .map((t) => t.difficulty)
        .sort();
      expect(difficulties, subcategory.id).toEqual([
        'easy', 'easy', 'easy', 'easy', 'hard', 'hard', 'medium', 'medium', 'medium', 'medium',
      ]);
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

  it('ids seguem a numeração por prefixo, sem lacunas nem repetição (001 a 010)', () => {
    const byPrefix = new Map<string, number[]>();
    for (const topic of CATALOG.topics) {
      const prefix = topic.id.slice(0, 3);
      byPrefix.set(prefix, [...(byPrefix.get(prefix) ?? []), Number(topic.id.slice(4))]);
    }
    expect(byPrefix.size).toBe(SUBCATEGORY_COUNT);
    for (const [prefix, numbers] of byPrefix) {
      expect([...numbers].sort((a, b) => a - b), prefix).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    }
  });

  it('todo tema tem curiosidade e fonte https', () => {
    for (const topic of CATALOG.topics) {
      expect(topic.curiosity.trim().length, topic.id).toBeGreaterThan(0);
      expect(topic.source?.url, topic.id).toMatch(/^https:\/\//);
    }
  });

  it('não repete títulos (evita temas duplicados)', () => {
    const titles = CATALOG.topics.map((t) => t.title.toLocaleLowerCase('pt-BR'));
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('curiosidades seguem o tamanho editorial (30 a 70 palavras) e não se repetem', () => {
    for (const topic of CATALOG.topics) {
      const words = countWords(topic.curiosity);
      expect(words, topic.id).toBeGreaterThanOrEqual(CURIOSITY_MIN_WORDS);
      expect(words, topic.id).toBeLessThanOrEqual(CURIOSITY_MAX_WORDS);
    }
    const curiosities = CATALOG.topics.map((t) => t.curiosity);
    expect(new Set(curiosities).size).toBe(curiosities.length);
  });

  it('toda fonte tem rótulo descritivo além do endereço', () => {
    for (const topic of CATALOG.topics) {
      expect(topic.source?.label.trim().length ?? 0, topic.id).toBeGreaterThan(3);
      expect(topic.source?.label, topic.id).not.toBe(topic.source?.url);
    }
  });

  it('integra-se ao motor de filtragem', () => {
    const hard = filterTopics(CATALOG.topics, { difficulty: 'hard', categoryIds: [], subcategoryIds: [] });
    expect(hard).toHaveLength(SUBCATEGORY_COUNT * 2);
    const physicsAndSociety = filterTopics(CATALOG.topics, {
      difficulty: 'hard',
      categoryIds: ['sociedade'],
      subcategoryIds: ['fisica'],
    });
    expect(physicsAndSociety.map((t) => t.id)).toEqual(['FIS-005', 'FIS-010', 'ECO-005', 'ECO-010', 'POL-005', 'POL-010']);
  });
});

describe('validateTranslation', () => {
  const content = validateContent(validContent);
  const valid = {
    categories: { 'cat-a': 'Category A' },
    subcategories: { 'sub-b1': 'Sub B1' },
    topics: { 'AAA-001': { title: 'Topic 1', guidance: 'Investigate topic 1.', curiosity: 'Curiosity 1.' } },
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
      topics: { 'AAA-999': { title: 'T', guidance: 'G', curiosity: 'C' } },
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
    expect(translationIssues({ ...valid, topics: { 'AAA-001': { title: 'T', guidance: 'G' } } })[0]).toMatch(
      /^topics\.AAA-001\.curiosity:/,
    );
    expect(
      translationIssues({
        ...valid,
        topics: { 'AAA-001': { title: 'T', guidance: 'G', curiosity: 'C', difficulty: 'easy' } },
      }),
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

  it('traduz todos os temas, com título, direcionamento e curiosidade (o mesmo id nos dois idiomas)', () => {
    expect(Object.keys(english.topics).sort()).toEqual(CATALOG.topics.map((t) => t.id).sort());
    for (const [id, topic] of Object.entries(english.topics)) {
      expect(topic.curiosity.trim().length, id).toBeGreaterThan(0);
    }
  });

  it('segue a convenção editorial: direcionamento começa com "Investigate"', () => {
    for (const [id, topic] of Object.entries(english.topics)) expect(topic.guidance, id).toMatch(/^Investigate /);
  });

  it('curiosidades em inglês seguem o mesmo tamanho editorial (30 a 70 palavras) e não se repetem', () => {
    for (const [id, topic] of Object.entries(english.topics)) {
      const words = countWords(topic.curiosity);
      expect(words, id).toBeGreaterThanOrEqual(CURIOSITY_MIN_WORDS);
      expect(words, id).toBeLessThanOrEqual(CURIOSITY_MAX_WORDS);
    }
    const curiosities = Object.values(english.topics).map((t) => t.curiosity);
    expect(new Set(curiosities).size).toBe(curiosities.length);
  });

  it('não repete títulos em inglês', () => {
    const titles = Object.values(english.topics).map((t) => t.title.toLowerCase());
    expect(new Set(titles).size).toBe(titles.length);
  });
});
