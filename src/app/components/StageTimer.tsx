import {
  formatClock,
  isFinalStretch,
  remainingFraction,
  remainingMs,
  type Countdown,
} from '../../core/countdown';
import { TIMER_COPY } from '../copy';
import { Icon } from './Icon';

interface StageTimerProps {
  readonly countdown: Countdown;
  readonly now: number;
  /** Nome da etapa para leitores de tela (ex.: "pesquisa"). */
  readonly stageLabel: string;
}

/**
 * Tempo restante + barra discreta. Todos os valores vêm do núcleo a partir de `now`.
 * Acessibilidade: o relógio usa role="timer" (não é anunciado a cada segundo) e
 * uma região viva separada anuncia o último minuto UMA vez: o texto não muda
 * depois disso, então não há novo anúncio (D4). Sem som.
 */
export function StageTimer({ countdown, now, stageLabel }: StageTimerProps) {
  const remaining = remainingMs(countdown, now);
  const finalStretch = isFinalStretch(countdown, now);
  const fraction = remainingFraction(countdown, now);

  return (
    <div className={['stage-timer', finalStretch && 'stage-timer--final'].filter(Boolean).join(' ')}>
      <Icon name="clock" size={20} />
      <span role="timer" className="stage-timer__clock">
        <span className="visually-hidden">{TIMER_COPY.remaining(stageLabel)} </span>
        {formatClock(remaining)}
      </span>
      <span className="stage-timer__track" aria-hidden="true">
        <span className="stage-timer__bar" style={{ transform: `scaleX(${fraction})` }} />
      </span>
      <span className="visually-hidden" aria-live="polite">
        {finalStretch || remaining === 0 ? TIMER_COPY.finalMinute : ''}
      </span>
    </div>
  );
}
