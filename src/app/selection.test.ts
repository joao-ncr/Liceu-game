import { describe, expect, it } from 'vitest';
import { EMPTY_SELECTION, toTopicFilter, toggleId } from './selection';

describe('toggleId', () => {
  it('marca e desmarca sem alterar a lista original', () => {
    const original = ['a'];
    expect(toggleId(original, 'b')).toEqual(['a', 'b']);
    expect(toggleId(original, 'a')).toEqual([]);
    expect(original).toEqual(['a']);
  });
});

describe('toTopicFilter', () => {
  it('não gera filtro sem dificuldade (obrigatória)', () => {
    expect(toTopicFilter(EMPTY_SELECTION)).toBeNull();
  });

  it('repassa as seleções ao motor sem reinterpretá-las', () => {
    expect(toTopicFilter({ difficulty: 'hard', categoryIds: ['x'], subcategoryIds: ['y'] })).toEqual({
      difficulty: 'hard',
      categoryIds: ['x'],
      subcategoryIds: ['y'],
    });
  });
});
