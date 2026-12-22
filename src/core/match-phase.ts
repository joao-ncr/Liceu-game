import { createCountdown, isExpired, type Countdown } from './countdown';
import type { PreparedMatch } from './match';
import type { DrawableTopic } from './topic-draw';

/**
 * Máquina de fases da partida: reducer puro, sem React/DOM, com o tempo entrando
 * pelas ações (`now`). Cada transição só parte da sua fase de origem, então ações
 * repetidas ou atrasadas (dois ticks após o prazo, duplo clique, clique logo após
 * o fim) não produzem transições duplicadas: o reducer devolve o MESMO estado.
 *
 *   research ──tick(prazo)/end-research──▶ research-done
 *   research-done ──continue(now)──▶ presentation   (cronômetro só começa aqui, D2)
 *   presentation ──tick(prazo)/end-presentation──▶ presentation-done
 *   presentation-done ──conclude──▶ curiosity      ("Você sabia?", sem cronômetro)
 *   curiosity ──finish──▶ finished
 */

/** Como a etapa terminou: pelo jogador (D1) ou pelo cronômetro. */
export type StageEnd = 'manual' | 'timeout';

export type MatchState<T extends DrawableTopic> =
  | { readonly phase: 'research'; readonly match: PreparedMatch<T>; readonly countdown: Countdown }
  | { readonly phase: 'research-done'; readonly match: PreparedMatch<T>; readonly endedBy: StageEnd }
  | { readonly phase: 'presentation'; readonly match: PreparedMatch<T>; readonly countdown: Countdown }
  | { readonly phase: 'presentation-done'; readonly match: PreparedMatch<T>; readonly endedBy: StageEnd }
  | { readonly phase: 'curiosity'; readonly match: PreparedMatch<T> }
  | { readonly phase: 'finished'; readonly match: PreparedMatch<T> };

export type MatchAction =
  /** Consulta periódica do relógio; só tem efeito quando o prazo da etapa já passou. */
  | { readonly type: 'tick'; readonly now: number }
  /** Jogador encerra a pesquisa antes do fim (D1). */
  | { readonly type: 'end-research' }
  /** Jogador avança da transição para a apresentação; o cronômetro parte de `now` (D2). */
  | { readonly type: 'continue'; readonly now: number }
  /** Jogador encerra a apresentação antes do fim (D1). */
  | { readonly type: 'end-presentation' }
  /** Jogador conclui a apresentação e vê a curiosidade do tema (D3). */
  | { readonly type: 'conclude' }
  /** Jogador segue da curiosidade para o encerramento. */
  | { readonly type: 'finish' };

/** Fases com cronômetro em andamento. */
export type TimedPhase = 'research' | 'presentation';

export function isTimed<T extends DrawableTopic>(
  state: MatchState<T>,
): state is Extract<MatchState<T>, { phase: TimedPhase }> {
  return state.phase === 'research' || state.phase === 'presentation';
}

/** Inicia a pesquisa: o cronômetro parte de `now` com a duração da dificuldade. */
export function startResearch<T extends DrawableTopic>(match: PreparedMatch<T>, now: number): MatchState<T> {
  return { phase: 'research', match, countdown: createCountdown(now, match.researchSeconds) };
}

export function matchReducer<T extends DrawableTopic>(state: MatchState<T>, action: MatchAction): MatchState<T> {
  const { match } = state;

  switch (state.phase) {
    case 'research':
      if (action.type === 'end-research') return { phase: 'research-done', match, endedBy: 'manual' };
      if (action.type === 'tick' && isExpired(state.countdown, action.now)) {
        return { phase: 'research-done', match, endedBy: 'timeout' };
      }
      return state;

    case 'research-done':
      return action.type === 'continue'
        ? { phase: 'presentation', match, countdown: createCountdown(action.now, match.presentationSeconds) }
        : state;

    case 'presentation':
      if (action.type === 'end-presentation') return { phase: 'presentation-done', match, endedBy: 'manual' };
      if (action.type === 'tick' && isExpired(state.countdown, action.now)) {
        return { phase: 'presentation-done', match, endedBy: 'timeout' };
      }
      return state;

    case 'presentation-done':
      return action.type === 'conclude' ? { phase: 'curiosity', match } : state;

    case 'curiosity':
      return action.type === 'finish' ? { phase: 'finished', match } : state;

    case 'finished':
      return state;
  }
}
