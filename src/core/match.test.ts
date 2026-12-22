import { describe, expect, it } from 'vitest';
import { prepareMatch } from './match';
import type { DrawableTopic } from './topic-draw';

// Fixtures de teste: NÃO são o catálogo real.
const topics: DrawableTopic[] = [
  { id: 'AAA-001', categoryId: 'cat-a', subcategoryId: 'sub-a1', difficulty: 'easy' },
  { id: 'AAA-002', categoryId: 'cat-a', subcategoryId: 'sub-a1', difficulty: 'easy' },
  { id: 'AAA-003', categoryId: 'cat-a', subcategoryId: 'sub-a1', difficulty: 'hard' },
];
const none = { categoryIds: [], subcategoryIds: [] };

describe('prepareMatch', () => {
  it.each([
    ['easy', 15 * 60, 5 * 60],
    ['hard', 10 * 60, 4 * 60],
  ] as const)('entrega as durações aprovadas da dificuldade %s', (difficulty, research, presentation) => {
    const result = prepareMatch(topics, { difficulty, ...none }, new Set(), () => 0);
    if (result.status !== 'ready') throw new Error('esperava partida pronta');
    expect(result.match).toMatchObject({ difficulty, researchSeconds: research, presentationSeconds: presentation });
  });

  it('sorteia apenas dentro do filtro e usa a aleatoriedade injetada', () => {
    const result = prepareMatch(topics, { difficulty: 'easy', ...none }, new Set(), () => 0.99);
    if (result.status !== 'ready') throw new Error('esperava partida pronta');
    expect(result.match.topic.id).toBe('AAA-002');
    expect([...result.drawnIds]).toEqual(['AAA-002']);
  });

  it('não repete o tema enquanto houver outros elegíveis', () => {
    const result = prepareMatch(topics, { difficulty: 'easy', ...none }, new Set(['AAA-001']), () => 0);
    if (result.status !== 'ready') throw new Error('esperava partida pronta');
    expect(result.match.topic.id).toBe('AAA-002');
  });

  it('sinaliza ausência de temas elegíveis em vez de sortear fora do filtro', () => {
    const filter = { difficulty: 'medium', ...none } as const;
    expect(prepareMatch(topics, filter, new Set(), () => 0)).toEqual({ status: 'no-eligible-topics' });
  });
});
