import type { Difficulty } from '../../core/difficulty';
import type { SpriteName } from './pixel/sprites';

/** Figura de cada dificuldade (igual em todos os idiomas). */
export const DIFFICULTY_SPRITES: Readonly<Record<Difficulty, SpriteName>> = {
  easy: 'sprout',
  medium: 'bulb',
  hard: 'rocket',
};

const CATEGORY_SPRITES: Readonly<Record<string, SpriteName>> = {
  ciencias: 'telescope',
  tecnologia: 'computer',
  humanidades: 'temple',
  'artes-e-cultura': 'palette',
  sociedade: 'people',
};

/** Categoria nova no catálogo funciona sem código: aparece como pasta até ganhar figura. */
export function categorySprite(categoryId: string): SpriteName {
  return CATEGORY_SPRITES[categoryId] ?? 'folder';
}
