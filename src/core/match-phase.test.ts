import { describe, expect, it } from 'vitest';
import type { PreparedMatch } from './match';
import { isTimed, matchReducer, startResearch, type MatchAction, type MatchState } from './match-phase';
import type { DrawableTopic } from './topic-draw';

// Fixture de teste: NÃO é o catálogo real.
const match: PreparedMatch<DrawableTopic> = {
  difficulty: 'medium',
  topic: { id: 'AAA-001', categoryId: 'cat-a', subcategoryId: 'sub-a1', difficulty: 'medium' },
  researchSeconds: 600,
  presentationSeconds: 240,
};
const T0 = 50_000;
type State = MatchState<DrawableTopic>;

const run = (state: State, ...actions: MatchAction[]) => actions.reduce<State>(matchReducer, state);

const research = startResearch(match, T0);
const researchDone = matchReducer(research, { type: 'end-research' });
const T1 = T0 + 900_000;
const presentation = matchReducer(researchDone, { type: 'continue', now: T1 });
const presentationDone = matchReducer(presentation, { type: 'end-presentation' });
const curiosity = matchReducer(presentationDone, { type: 'conclude' });

/** Todas as ações possíveis, para provar que fases ignoram as que não lhes cabem. */
const ALL_ACTIONS: MatchAction[] = [
  { type: 'tick', now: T0 + 10_000_000 },
  { type: 'end-research' },
  { type: 'continue', now: T0 + 10_000_000 },
  { type: 'end-presentation' },
  { type: 'conclude' },
  { type: 'finish' },
];

describe('startResearch', () => {
  it('inicia a pesquisa com a duração da partida preparada', () => {
    expect(research).toMatchObject({ phase: 'research', match });
    if (research.phase !== 'research') throw new Error('esperava pesquisa');
    expect(research.countdown).toEqual({ startedAt: T0, durationMs: 600_000, deadline: T0 + 600_000 });
  });
});

describe('pesquisa', () => {
  it('ignora ticks antes do prazo, devolvendo o mesmo estado (sem re-render)', () => {
    expect(matchReducer(research, { type: 'tick', now: T0 + 599_999 })).toBe(research);
  });

  it('encerra automaticamente quando o prazo chega, mesmo com tick muito atrasado', () => {
    expect(matchReducer(research, { type: 'tick', now: T0 + 600_000 })).toEqual({
      phase: 'research-done',
      match,
      endedBy: 'timeout',
    });
    expect(matchReducer(research, { type: 'tick', now: T0 + 3_600_000 })).toMatchObject({ endedBy: 'timeout' });
  });

  it('permite ao jogador encerrar antes do fim', () => {
    expect(researchDone).toEqual({ phase: 'research-done', match, endedBy: 'manual' });
  });

  it('não pula etapas: continuar, encerrar apresentação ou concluir não têm efeito', () => {
    for (const type of ['end-presentation', 'conclude', 'finish'] as const) {
      expect(matchReducer(research, { type })).toBe(research);
    }
    expect(matchReducer(research, { type: 'continue', now: T0 })).toBe(research);
  });
});

describe('transição (pesquisa concluída)', () => {
  it('não consome tempo: o cronômetro da apresentação só começa ao continuar (D2)', () => {
    expect(isTimed(researchDone)).toBe(false);
    expect(matchReducer(researchDone, { type: 'tick', now: T0 + 10_000_000 })).toBe(researchDone);
    if (presentation.phase !== 'presentation') throw new Error('esperava apresentação');
    expect(presentation.countdown).toEqual({ startedAt: T1, durationMs: 240_000, deadline: T1 + 240_000 });
  });

  it('um segundo "continuar" (duplo clique) não reinicia o cronômetro', () => {
    expect(matchReducer(presentation, { type: 'continue', now: T1 + 5_000 })).toBe(presentation);
  });
});

describe('apresentação', () => {
  it('encerra automaticamente no prazo da apresentação', () => {
    expect(matchReducer(presentation, { type: 'tick', now: T1 + 239_999 })).toBe(presentation);
    expect(matchReducer(presentation, { type: 'tick', now: T1 + 240_000 })).toEqual({
      phase: 'presentation-done',
      match,
      endedBy: 'timeout',
    });
  });

  it('permite encerrar antes do fim e ignora encerramentos de pesquisa atrasados', () => {
    expect(presentationDone).toEqual({ phase: 'presentation-done', match, endedBy: 'manual' });
    expect(matchReducer(presentation, { type: 'end-research' })).toBe(presentation);
  });
});

describe('curiosidade e encerramento', () => {
  it('concluir a apresentação leva à curiosidade do mesmo tema, sem cronômetro', () => {
    expect(curiosity).toEqual({ phase: 'curiosity', match });
  });

  it('a apresentação encerrada não pula a curiosidade', () => {
    expect(matchReducer(presentationDone, { type: 'finish' })).toBe(presentationDone);
  });

  it('a curiosidade só avança com "finish" e ignora ações repetidas ou atrasadas', () => {
    for (const action of ALL_ACTIONS.filter((a) => a.type !== 'finish')) {
      expect(matchReducer(curiosity, action)).toBe(curiosity);
    }
    expect(matchReducer(curiosity, { type: 'finish' })).toEqual({ phase: 'finished', match });
  });

  it('a partida finalizada ignora qualquer ação', () => {
    const finished = matchReducer(curiosity, { type: 'finish' });
    for (const action of ALL_ACTIONS) expect(matchReducer(finished, action)).toBe(finished);
  });
});

describe('transições exatamente uma vez', () => {
  it('ações repetidas após cada transição não mudam o estado', () => {
    const doneByTimeout = matchReducer(research, { type: 'tick', now: T0 + 600_000 });
    expect(
      run(doneByTimeout, { type: 'tick', now: T0 + 600_250 }, { type: 'end-research' }, { type: 'tick', now: T0 + 900_000 }),
    ).toBe(doneByTimeout);

    const presentationByTimeout = matchReducer(presentation, { type: 'tick', now: T1 + 240_000 });
    expect(
      run(presentationByTimeout, { type: 'tick', now: T1 + 300_000 }, { type: 'end-presentation' }),
    ).toBe(presentationByTimeout);
  });

  it('o encerramento manual prevalece sobre um tick que chegue depois', () => {
    expect(matchReducer(researchDone, { type: 'tick', now: T0 + 600_000 })).toBe(researchDone);
    expect(matchReducer(presentationDone, { type: 'tick', now: T1 + 240_000 })).toBe(presentationDone);
  });

  it('percorre a partida completa na ordem aprovada', () => {
    const finished = matchReducer(curiosity, { type: 'finish' });
    const phases = [research, researchDone, presentation, presentationDone, curiosity, finished].map((state) => state.phase);
    expect(phases).toEqual(['research', 'research-done', 'presentation', 'presentation-done', 'curiosity', 'finished']);
  });
});
