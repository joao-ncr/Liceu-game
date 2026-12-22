import type { Difficulty } from '../../core/difficulty';
import type { IconName } from './Icon';

/** Símbolo de cada dificuldade (igual em todos os idiomas). */
export const DIFFICULTY_ICONS: Readonly<Record<Difficulty, IconName>> = {
  easy: 'leaf',
  medium: 'column',
  hard: 'star',
};
