import { describe, expect, it, vi } from 'vitest';
import { drawTopic, filterTopics, type DrawableTopic, type TopicFilter } from './topic-draw';

// Fixtures de teste: NÃO são o catálogo real do jogo.
const TOPICS: readonly DrawableTopic[] = [
  { id: 'a1-easy', categoryId: 'cat-a', subcategoryId: 'sub-a1', difficulty: 'easy' },
  { id: 'a1-hard', categoryId: 'cat-a', subcategoryId: 'sub-a1', difficulty: 'hard' },
  { id: 'a2-easy', categoryId: 'cat-a', subcategoryId: 'sub-a2', difficulty: 'easy' },
  { id: 'b1-easy', categoryId: 'cat-b', subcategoryId: 'sub-b1', difficulty: 'easy' },
  { id: 'b1-medium', categoryId: 'cat-b', subcategoryId: 'sub-b1', difficulty: 'medium' },
  { id: 'c1-easy', categoryId: 'cat-c', subcategoryId: 'sub-c1', difficulty: 'easy' },
];

function filter(overrides: Partial<TopicFilter>): TopicFilter {
  return { difficulty: 'easy', categoryIds: [], subcategoryIds: [], ...overrides };
}

const ids = (topics: readonly DrawableTopic[]) => topics.map((t) => t.id).sort();

/** Sorteia repetidamente, encadeando o histórico, e devolve os resultados. */
function drawMany(times: number, f: TopicFilter, random: () => number, start = new Set<string>()) {
  let history: ReadonlySet<string> = start;
  const results = [];
  for (let i = 0; i < times; i++) {
    const result = drawTopic(TOPICS, f, history, random);
    if (result.status !== 'drawn') throw new Error('esperava um sorteio');
    history = result.drawnIds;
    results.push(result);
  }
  return results;
}

describe('filterTopics', () => {
  it('filtra pela dificuldade', () => {
    expect(ids(filterTopics(TOPICS, filter({ difficulty: 'hard', categoryIds: ['cat-a', 'cat-b'] })))).toEqual([
      'a1-hard',
    ]);
  });

  it('categoria principal inclui todas as suas subcategorias', () => {
    expect(ids(filterTopics(TOPICS, filter({ categoryIds: ['cat-a'] })))).toEqual(['a1-easy', 'a2-easy']);
  });

  it('subcategoria restringe o universo', () => {
    expect(ids(filterTopics(TOPICS, filter({ subcategoryIds: ['sub-a2'] })))).toEqual(['a2-easy']);
  });

  it('combina categorias e subcategorias por união', () => {
    expect(ids(filterTopics(TOPICS, filter({ categoryIds: ['cat-c'], subcategoryIds: ['sub-a1', 'sub-b1'] })))).toEqual(
      ['a1-easy', 'b1-easy', 'c1-easy'],
    );
  });

  it('sem categoria selecionada, inclui todas as categorias (filtro apenas por dificuldade)', () => {
    expect(ids(filterTopics(TOPICS, filter({})))).toEqual(['a1-easy', 'a2-easy', 'b1-easy', 'c1-easy']);
    expect(ids(filterTopics(TOPICS, filter({ difficulty: 'medium' })))).toEqual(['b1-medium']);
  });

  it('categoria e subcategoria dela selecionadas juntas não duplicam temas', () => {
    expect(ids(filterTopics(TOPICS, filter({ categoryIds: ['cat-a'], subcategoryIds: ['sub-a1'] })))).toEqual([
      'a1-easy',
      'a2-easy',
    ]);
  });
});

describe('drawTopic', () => {
  it('não sorteia quando não há temas elegíveis (nem recorre a temas fora do filtro)', () => {
    const random = () => {
      throw new Error('random não deveria ser chamado');
    };
    expect(drawTopic(TOPICS, filter({ difficulty: 'medium', categoryIds: ['cat-a'] }), new Set(), random)).toEqual({
      status: 'no-eligible-topics',
    });
    expect(drawTopic([], filter({ categoryIds: ['cat-a'] }), new Set(), random)).toEqual({
      status: 'no-eligible-topics',
    });
  });

  it('sorteia somente temas compatíveis com os filtros, usando o random injetado', () => {
    const f = filter({ categoryIds: ['cat-a'] });
    const first = drawTopic(TOPICS, f, new Set(), () => 0);
    const last = drawTopic(TOPICS, f, new Set(), () => 0.999);
    expect(first).toMatchObject({ status: 'drawn', topic: { id: 'a1-easy' }, newCycle: false });
    expect(last).toMatchObject({ status: 'drawn', topic: { id: 'a2-easy' } });
  });

  it('não repete temas antes de esgotar os elegíveis', () => {
    const f = filter({ categoryIds: ['cat-a', 'cat-b', 'cat-c'] });
    const drawn = drawMany(4, f, () => 0).map((r) => r.topic.id);
    expect(new Set(drawn).size).toBe(4);
    expect(drawn.sort()).toEqual(['a1-easy', 'a2-easy', 'b1-easy', 'c1-easy']);
  });

  it('inicia novo ciclo após esgotar os elegíveis', () => {
    const f = filter({ categoryIds: ['cat-a'] });
    const [, second, third, fourth] = drawMany(4, f, () => 0);
    expect(second?.newCycle).toBe(false);
    expect(third?.newCycle).toBe(true);
    expect(third?.drawnIds).toEqual(new Set([third?.topic.id]));
    expect(fourth?.newCycle).toBe(false);
    expect(fourth?.topic.id).not.toBe(third?.topic.id);
  });

  it('novo ciclo preserva o histórico de temas sorteados sob outros filtros', () => {
    const result = drawTopic(TOPICS, filter({ subcategoryIds: ['sub-a2'] }), new Set(['a2-easy', 'b1-easy']), () => 0);
    expect(result).toMatchObject({ status: 'drawn', topic: { id: 'a2-easy' }, newCycle: true });
    if (result.status === 'drawn') expect(result.drawnIds).toEqual(new Set(['a2-easy', 'b1-easy']));
  });

  it('não altera o histórico recebido', () => {
    const history = new Set(['a1-easy']);
    drawTopic(TOPICS, filter({ categoryIds: ['cat-a'] }), history, () => 0);
    expect(history).toEqual(new Set(['a1-easy']));
  });

  it('usa Math.random quando nenhuma fonte de aleatoriedade é injetada', () => {
    const spy = vi.spyOn(Math, 'random').mockReturnValue(0.999);
    try {
      expect(drawTopic(TOPICS, filter({ categoryIds: ['cat-a'] }), new Set())).toMatchObject({
        topic: { id: 'a2-easy' },
      });
      expect(spy).toHaveBeenCalledOnce();
    } finally {
      spy.mockRestore();
    }
  });

  it.each([1, -0.1, Number.NaN])('rejeita random() fora de [0, 1): %p', (value) => {
    expect(() => drawTopic(TOPICS, filter({ categoryIds: ['cat-a'] }), new Set(), () => value)).toThrow(RangeError);
  });
});
