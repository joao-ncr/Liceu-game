import { describe, expect, it } from 'vitest';
import { PIXEL_COLORS, SPRITES } from './sprites';

describe('sprites', () => {
  it.each(Object.entries(SPRITES))('%s é retangular e só usa cores da paleta', (_name, rows: readonly string[]) => {
    expect(new Set(rows.map((row) => row.length)).size).toBe(1);
    const unknown = [...new Set(rows.join(''))].filter((key) => key !== '.' && !(key in PIXEL_COLORS));
    expect(unknown).toEqual([]);
  });
});
