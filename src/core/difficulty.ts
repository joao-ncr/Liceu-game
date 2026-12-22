/**
 * Regras de dificuldade aprovadas pelo Product Owner.
 * Fonte única de verdade para durações: não duplicar estes valores em outros módulos.
 */

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;

export type Difficulty = (typeof DIFFICULTIES)[number];

export interface DifficultyConfig {
  /** Duração da etapa de pesquisa, em segundos. */
  readonly researchSeconds: number;
  /** Duração da etapa de apresentação, em segundos. */
  readonly presentationSeconds: number;
}

const MINUTE = 60;

export const DIFFICULTY_CONFIG: Readonly<Record<Difficulty, DifficultyConfig>> = {
  easy: { researchSeconds: 15 * MINUTE, presentationSeconds: 5 * MINUTE },
  medium: { researchSeconds: 10 * MINUTE, presentationSeconds: 4 * MINUTE },
  hard: { researchSeconds: 10 * MINUTE, presentationSeconds: 4 * MINUTE },
};

export function isDifficulty(value: unknown): value is Difficulty {
  return typeof value === 'string' && (DIFFICULTIES as readonly string[]).includes(value);
}
