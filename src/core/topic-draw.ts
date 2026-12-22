import type { Difficulty } from './difficulty';

/**
 * Motor de filtragem e sorteio de temas. TypeScript puro, sem React/DOM.
 *
 * Recebe os temas já com categoria e subcategoria resolvidas, para não depender
 * do formato do catálogo em `src/content` (que o adapta a esta interface).
 */

export interface DrawableTopic {
  readonly id: string;
  readonly categoryId: string;
  readonly subcategoryId: string;
  readonly difficulty: Difficulty;
}

export interface TopicFilter {
  readonly difficulty: Difficulty;
  /** Categorias principais selecionadas: incluem todas as suas subcategorias. */
  readonly categoryIds: readonly string[];
  /** Subcategorias selecionadas individualmente (restringem o universo). */
  readonly subcategoryIds: readonly string[];
}

export type DrawResult<T extends DrawableTopic> =
  | {
      readonly status: 'drawn';
      readonly topic: T;
      /** Histórico atualizado da sessão, a ser passado ao próximo sorteio. */
      readonly drawnIds: ReadonlySet<string>;
      /** true quando os elegíveis haviam se esgotado e um novo ciclo começou. */
      readonly newCycle: boolean;
    }
  | { readonly status: 'no-eligible-topics' };

/**
 * Dificuldade é filtro obrigatório. A seleção de categorias é a união das
 * categorias principais e das subcategorias marcadas; nenhuma seleção inclui
 * todas as categorias (regra do PO). Cada tema aparece no máximo uma vez.
 */
export function filterTopics<T extends DrawableTopic>(
  topics: readonly T[],
  filter: TopicFilter,
): T[] {
  const categories = new Set(filter.categoryIds);
  const subcategories = new Set(filter.subcategoryIds);
  const allCategories = categories.size === 0 && subcategories.size === 0;
  return topics.filter(
    (topic) =>
      topic.difficulty === filter.difficulty &&
      (allCategories || categories.has(topic.categoryId) || subcategories.has(topic.subcategoryId)),
  );
}

/**
 * Sorteia um tema elegível ainda não sorteado. Esgotados os elegíveis, inicia um
 * novo ciclo liberando apenas os temas deste conjunto: temas sorteados sob outros
 * filtros continuam no histórico. Função pura: o histórico entra e sai por valor.
 *
 * @param random fonte de aleatoriedade em [0, 1); injete uma determinística nos testes.
 */
export function drawTopic<T extends DrawableTopic>(
  topics: readonly T[],
  filter: TopicFilter,
  drawnIds: ReadonlySet<string>,
  random: () => number = Math.random,
): DrawResult<T> {
  const eligible = filterTopics(topics, filter);
  if (eligible.length === 0) return { status: 'no-eligible-topics' };

  const unseen = eligible.filter((topic) => !drawnIds.has(topic.id));
  const newCycle = unseen.length === 0;
  const pool = newCycle ? eligible : unseen;

  const value = random();
  if (!(value >= 0 && value < 1)) {
    throw new RangeError(`random() deve retornar um número em [0, 1); recebeu ${value}`);
  }
  const topic = pool[Math.floor(value * pool.length)];
  if (!topic) throw new Error('Índice de sorteio fora do conjunto elegível');

  const history = new Set(drawnIds);
  if (newCycle) for (const { id } of eligible) history.delete(id);
  history.add(topic.id);

  return { status: 'drawn', topic, drawnIds: history, newCycle };
}
