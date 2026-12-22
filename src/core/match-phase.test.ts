import { describe, expect, it } from 'vitest';
import type { PreparedMatch } from './match';
import { matchReducer, startResearch, type MatchState } from './match-phase';
import type { DrawableTopic } from './topic-draw';

// Fixture de teste: NÃO é o catálogo real.
const match: PreparedMatch<DrawableTopic> = {
  difficulty: 'medium',
  topic: { id: 'AAA-001', categoryId: 'cat-a', subcategoryId: 'sub-a1', difficulty: 'medium' },
  researchSeconds: 600,
  presentationSeconds: 240,
};
const T0 = 50_000;

describe('startResearch', () => {
  it('inicia a pesquisa com a duração da partida preparada', () => {
    const state = startResearch(match, T0);
    expect(state).toMatchObject({ phase: 'research', match });
    if (state.phase !== 'research') throw new Error('esperava pesquisa');
    expect(state.countdown).toEqual({ startedAt: T0, durationMs: 600_000, deadline: T0 + 600_000 });
  });
});

describe('matchReducer', () => {
  const research = startResearch(match, T0);

  it('ignora ticks antes do prazo, devolvendo o mesmo estado (sem re-render)', () => {
    expect(matchReducer(research, { type: 'tick', now: T0 + 599_999 })).toBe(research);
  });

  it('encerra a pesquisa automaticamente quando o prazo chega', () => {
    expect(matchReducer(research, { type: 'tick', now: T0 + 600_000 })).toEqual({
      phase: 'research-done',
      match,
      endedBy: 'timeout',
    });
  });

  it('encerra também com um tick muito atrasado (aba oculta por mais que a duração)', () => {
    const late = matchReducer(research, { type: 'tick', now: T0 + 3_600_000 });
    expect(late).toMatchObject({ phase: 'research-done', endedBy: 'timeout' });
  });

  it('permite ao jogador encerrar antes do fim', () => {
    expect(matchReducer(research, { type: 'end-research' })).toEqual({
      phase: 'research-done',
      match,
      endedBy: 'manual',
    });
  });

  it('transiciona exatamente uma vez: ações repetidas após o fim não mudam o estado', () => {
    const done = matchReducer(research, { type: 'tick', now: T0 + 600_000 });
    const actions = [
      { type: 'tick', now: T0 + 600_250 },
      { type: 'tick', now: T0 + 900_000 },
      { type: 'end-research' },
    ] as const;
    const after = actions.reduce<MatchState<DrawableTopic>>((state, action) => matchReducer(state, action), done);
    expect(after).toBe(done);
    expect(after).toMatchObject({ endedBy: 'timeout' });
  });

  it('o encerramento manual prevalece sobre um tick que chegue depois', () => {
    const manual = matchReducer(research, { type: 'end-research' });
    expect(matchReducer(manual, { type: 'tick', now: T0 + 600_000 })).toBe(manual);
  });
});
