import { DIFFICULTY_CONFIG, type Difficulty } from './difficulty';
import { drawTopic, type DrawableTopic, type TopicFilter } from './topic-draw';

/**
 * Preparação de partida: compõe o sorteio (`drawTopic`) com as durações aprovadas.
 * Não replica nenhuma regra de filtragem ou sorteio; só entrega os dados que a
 * etapa seguinte (cronômetros) precisará. TypeScript puro, sem React/DOM.
 */

export interface PreparedMatch<T extends DrawableTopic> {
  readonly difficulty: Difficulty;
  readonly topic: T;
  readonly researchSeconds: number;
  readonly presentationSeconds: number;
}

export type PrepareMatchResult<T extends DrawableTopic> =
  | {
      readonly status: 'ready';
      readonly match: PreparedMatch<T>;
      /** Histórico atualizado da sessão, a ser passado à próxima preparação. */
      readonly drawnIds: ReadonlySet<string>;
    }
  | { readonly status: 'no-eligible-topics' };

export function prepareMatch<T extends DrawableTopic>(
  topics: readonly T[],
  filter: TopicFilter,
  drawnIds: ReadonlySet<string>,
  random?: () => number,
): PrepareMatchResult<T> {
  const result = drawTopic(topics, filter, drawnIds, random);
  if (result.status === 'no-eligible-topics') return result;

  const { researchSeconds, presentationSeconds } = DIFFICULTY_CONFIG[filter.difficulty];
  return {
    status: 'ready',
    match: { difficulty: filter.difficulty, topic: result.topic, researchSeconds, presentationSeconds },
    drawnIds: result.drawnIds,
  };
}
