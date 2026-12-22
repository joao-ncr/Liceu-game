import type { Topic } from '../../content/schema';
import { formatClock, remainingMs, type Countdown } from '../../core/countdown';
import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { Emblem } from '../components/Emblem';
import { StageTimer } from '../components/StageTimer';
import { PRESENTATION_COPY } from '../copy';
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
  useDocumentTitle(PRESENTATION_COPY.documentTitle(formatClock(remainingMs(countdown, now))));

  return (
    <div className="screen screen--presentation">
      <BrandHeader>
        <StageTimer countdown={countdown} now={now} stageLabel={PRESENTATION_COPY.stage} />
      </BrandHeader>
      <main className="transition presentation">
        <Emblem icon="mic" variant="plain" />
        <h1 ref={headingRef} tabIndex={-1}>
          {PRESENTATION_COPY.title}
        </h1>
        <p className="transition__message">{PRESENTATION_COPY.message}</p>
        <p className="presentation__topic">
          <span>{PRESENTATION_COPY.topicLabel}</span> {topic.title}
        </p>
        <Button variant="quiet" onClick={onEnd} className="presentation__end">
          {PRESENTATION_COPY.end}
        </Button>
      </main>
    </div>
  );
}
