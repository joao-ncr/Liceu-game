import {
  formatClock,
  isFinalStretch,
  remainingFraction,
  remainingMs,
  type Countdown,
} from '../../core/countdown';
import { useI18n } from '../i18n/i18n';
import { SegmentClock } from './SegmentClock';

interface StageTimerProps {
  readonly countdown: Countdown;
  readonly now: number;
  /** Nome da etapa para leitores de tela (ex.: "pesquisa"). */
  readonly stageLabel: string;
}

/**
 * Tempo restante em visor de LEDs + barra discreta. Todos os valores vêm do núcleo a partir de `now`.
 * Acessibilidade: o relógio usa role="timer" (não é anunciado a cada segundo) e
 * uma região viva separada anuncia o último minuto UMA vez: o texto não muda
 * depois disso, então não há novo anúncio (D4). Sem som.
 */
export function StageTimer({ countdown, now, stageLabel }: StageTimerProps) {
  const { t } = useI18n();
  const remaining = remainingMs(countdown, now);
  const finalStretch = isFinalStretch(countdown, now);
  const fraction = remainingFraction(countdown, now);

  return (
    <div className={['stage-timer', finalStretch && 'stage-timer--final'].filter(Boolean).join(' ')}>
      <span role="timer" className="stage-timer__clock">
        <span className="visually-hidden">
          {t.timer.remaining(stageLabel)} {formatClock(remaining)}
        </span>
        <SegmentClock value={formatClock(remaining)} />
      </span>
      <span className="stage-timer__track" aria-hidden="true">
        <span className="stage-timer__bar" style={{ transform: `scaleX(${fraction})` }} />
      </span>
      <span className="visually-hidden" aria-live="polite">
        {finalStretch || remaining === 0 ? t.timer.finalMinute : ''}
      </span>
    </div>
  );
}
