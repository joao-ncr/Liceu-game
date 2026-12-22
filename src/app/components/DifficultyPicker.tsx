import { DIFFICULTIES, DIFFICULTY_CONFIG, type Difficulty } from '../../core/difficulty';
import { DIFFICULTY_COPY, SETUP_COPY, formatMinutes } from '../copy';
import { Icon } from './Icon';

interface DifficultyPickerProps {
  readonly value: Difficulty | null;
  readonly onChange: (difficulty: Difficulty) => void;
}

/**
 * Três cartões de dificuldade sobre radios nativos: teclado (setas/Tab), foco e leitor
 * de tela vêm do navegador. Durações vêm de `DIFFICULTY_CONFIG`, nunca de texto fixo.
 */
export function DifficultyPicker({ value, onChange }: DifficultyPickerProps) {
  return (
    <fieldset className="difficulty-picker">
      <legend className="visually-hidden">{SETUP_COPY.title}</legend>
      {DIFFICULTIES.map((difficulty) => {
        const { researchSeconds, presentationSeconds } = DIFFICULTY_CONFIG[difficulty];
        const { label, icon } = DIFFICULTY_COPY[difficulty];
        return (
          <label key={difficulty} className="difficulty-card">
            <input
              className="difficulty-card__input"
              type="radio"
              name="difficulty"
              value={difficulty}
              checked={value === difficulty}
              onChange={() => onChange(difficulty)}
            />
            <span className="difficulty-card__body">
              <Icon name="check" size={18} className="difficulty-card__check" />
              <Icon name={icon} size={30} className="difficulty-card__icon" />
              <span className="difficulty-card__label">{label}</span>
              <span className="difficulty-card__times">
                <span>
                  <strong>{formatMinutes(researchSeconds)}</strong> {SETUP_COPY.research}
                </span>
                <span>
                  <strong>{formatMinutes(presentationSeconds)}</strong> {SETUP_COPY.presentation}
                </span>
              </span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
