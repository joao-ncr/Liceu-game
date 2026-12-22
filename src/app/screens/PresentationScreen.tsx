import type { Topic } from '../../content/schema';
import { formatClock, remainingMs, type Countdown } from '../../core/countdown';
import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { Emblem } from '../components/Emblem';
import { StageTimer } from '../components/StageTimer';
import { useI18n } from '../i18n/i18n';
import { useDocumentTitle } from '../hooks/use-document-title';
import { useHeadingFocus } from '../hooks/use-heading-focus';

interface PresentationScreenProps {
  readonly topic: Topic;
  readonly countdown: Countdown;
  readonly now: number;
  /** Encerramento antecipado pelo jogador (D1). Sem pausa, gravação ou avaliação. */
  readonly onEnd: () => void;
}

/** Tela 5: indica claramente o início da apresentação; o tempo restante em destaque. */
export function PresentationScreen({ topic, countdown, now, onEnd }: PresentationScreenProps) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(true);
  const { t } = useI18n();
  useDocumentTitle(t.presentation.documentTitle(formatClock(remainingMs(countdown, now))));

  return (
    <div className="screen screen--presentation">
      <BrandHeader>
        <StageTimer countdown={countdown} now={now} stageLabel={t.presentation.stage} />
      </BrandHeader>
      <main className="transition presentation">
        <Emblem icon="mic" variant="plain" />
        <h1 ref={headingRef} tabIndex={-1}>
          {t.presentation.title}
        </h1>
        <p className="transition__message">{t.presentation.message}</p>
        <p className="presentation__topic">
          <span>{t.presentation.topicLabel}</span> {topic.title}
        </p>
        <Button variant="quiet" onClick={onEnd} className="presentation__end">
          {t.presentation.end}
        </Button>
      </main>
    </div>
  );
}
