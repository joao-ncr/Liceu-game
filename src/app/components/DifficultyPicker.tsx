import { DIFFICULTIES, DIFFICULTY_CONFIG, type Difficulty } from '../../core/difficulty';
import { useI18n } from '../i18n/i18n';
import { DIFFICULTY_SPRITES } from './category-sprites';
import { PixelSprite } from './pixel/PixelSprite';

interface DifficultyPickerProps {
  readonly value: Difficulty | null;
  readonly onChange: (difficulty: Difficulty) => void;
}

/**
 * Três fichas de dificuldade sobre radios nativos: teclado (setas/Tab), foco e leitor
 * de tela vêm do navegador. Durações vêm de `DIFFICULTY_CONFIG`, nunca de texto fixo.
 */
export function DifficultyPicker({ value, onChange }: DifficultyPickerProps) {
  const { t } = useI18n();
  return (
    <fieldset className="difficulty-picker">
      <legend className="visually-hidden">{t.setup.title}</legend>
      {DIFFICULTIES.map((difficulty) => {
        const { researchSeconds, presentationSeconds } = DIFFICULTY_CONFIG[difficulty];
        return (
          <label key={difficulty} className={`difficulty-card difficulty-card--${difficulty}`}>
            <input
              className="difficulty-card__input"
              type="radio"
              name="difficulty"
              value={difficulty}
              checked={value === difficulty}
              onChange={() => onChange(difficulty)}
            />
            <span className="difficulty-card__body">
              <span className="difficulty-card__check" />
              <span className="difficulty-card__icon">
                <PixelSprite name={DIFFICULTY_SPRITES[difficulty]} scale={3} />
              </span>
              <span className="difficulty-card__label">{t.difficulty[difficulty]}</span>
              <span className="difficulty-card__times">
                <span>
                  <strong>{t.minutes(researchSeconds)}</strong> {t.setup.research}
                </span>
                <span>
                  <strong>{t.minutes(presentationSeconds)}</strong> {t.setup.presentation}
                </span>
              </span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
