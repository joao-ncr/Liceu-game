import type { Difficulty } from '../core/difficulty';
import type { TopicFilter } from '../core/topic-draw';

/**
 * Escolhas do jogador na preparação da partida. É só estado de interface: a
 * interpretação (união de categorias, "nenhuma marcada = todas") pertence ao motor.
 */
export interface MatchSelection {
  readonly difficulty: Difficulty | null;
  readonly categoryIds: readonly string[];
  readonly subcategoryIds: readonly string[];
}

export const EMPTY_SELECTION: MatchSelection = {
  difficulty: null,
  categoryIds: [],
  subcategoryIds: [],
};

export function toggleId(ids: readonly string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}

/** Converte a seleção no filtro do motor; `null` enquanto a dificuldade (obrigatória) falta. */
export function toTopicFilter(selection: MatchSelection): TopicFilter | null {
  if (!selection.difficulty) return null;
  return {
    difficulty: selection.difficulty,
    categoryIds: selection.categoryIds,
    subcategoryIds: selection.subcategoryIds,
  };
}
