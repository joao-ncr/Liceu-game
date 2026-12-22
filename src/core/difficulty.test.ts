import { describe, expect, it } from 'vitest';
import { DIFFICULTIES, DIFFICULTY_CONFIG, isDifficulty } from './difficulty';

describe('DIFFICULTY_CONFIG (regras aprovadas)', () => {
  it.each([
    ['easy', 15 * 60, 5 * 60],
    ['medium', 10 * 60, 4 * 60],
    ['hard', 10 * 60, 4 * 60],
  ] as const)('%s: pesquisa %i s, apresentação %i s', (difficulty, research, presentation) => {
    expect(DIFFICULTY_CONFIG[difficulty]).toEqual({
      researchSeconds: research,
      presentationSeconds: presentation,
    });
  });

  it('define configuração para todas as dificuldades', () => {
    expect(Object.keys(DIFFICULTY_CONFIG).sort()).toEqual([...DIFFICULTIES].sort());
  });
});

describe('isDifficulty', () => {
  it('aceita valores válidos', () => {
    expect(DIFFICULTIES.every(isDifficulty)).toBe(true);
  });

  it.each(['', 'EASY', 'extreme', null, undefined, 1, {}])('rejeita %p', (value) => {
    expect(isDifficulty(value)).toBe(false);
  });
});
