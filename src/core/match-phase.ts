import { createCountdown, isExpired, type Countdown } from './countdown';
import type { PreparedMatch } from './match';
import type { DrawableTopic } from './topic-draw';

/**
 * Máquina de fases da partida: reducer puro, sem React/DOM, com o tempo entrando
 * pelas ações (`now`). Cada transição só parte da fase de origem, então ações
 * repetidas ou atrasadas (dois ticks após o prazo, clique logo após o fim) não
 * produzem transições duplicadas: o reducer devolve o MESMO estado.
 *
 * Fases implementadas: pesquisa → pesquisa concluída. As seguintes (transição,
 * apresentação, encerramento) entram na Etapa 4.
 */

/** Como a etapa terminou: pelo jogador (D1) ou pelo cronômetro. */
export type StageEnd = 'manual' | 'timeout';

export type MatchState<T extends DrawableTopic> =
  | {
      readonly phase: 'research';
      readonly match: PreparedMatch<T>;
      readonly countdown: Countdown;
    }
  | {
      readonly phase: 'research-done';
      readonly match: PreparedMatch<T>;
      readonly endedBy: StageEnd;
    };

export type MatchAction =
  /** Consulta periódica do relógio; só tem efeito quando o prazo já passou. */
  | { readonly type: 'tick'; readonly now: number }
  /** Jogador encerra a pesquisa antes do fim (D1). */
  | { readonly type: 'end-research' };

/** Inicia a pesquisa: o cronômetro parte de `now` com a duração da dificuldade. */
export function startResearch<T extends DrawableTopic>(match: PreparedMatch<T>, now: number): MatchState<T> {
  return { phase: 'research', match, countdown: createCountdown(now, match.researchSeconds) };
}

export function matchReducer<T extends DrawableTopic>(state: MatchState<T>, action: MatchAction): MatchState<T> {
  if (state.phase !== 'research') return state;

  switch (action.type) {
    case 'tick':
      return isExpired(state.countdown, action.now)
        ? { phase: 'research-done', match: state.match, endedBy: 'timeout' }
        : state;
    case 'end-research':
      return { phase: 'research-done', match: state.match, endedBy: 'manual' };
  }
}
