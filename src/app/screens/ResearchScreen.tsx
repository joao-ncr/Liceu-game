import type { Topic } from '../../content/schema';
import { formatClock, remainingMs, type Countdown } from '../../core/countdown';
import type { PreparedMatch } from '../../core/match';
import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { StageTimer } from '../components/StageTimer';
import { TopicHeading } from '../components/TopicHeading';
import { RESEARCH_COPY } from '../copy';
import { useDocumentTitle } from '../hooks/use-document-title';
import { useHeadingFocus } from '../hooks/use-heading-focus';

interface ResearchScreenProps {
  readonly match: PreparedMatch<Topic>;
  readonly countdown: Countdown;
  readonly now: number;
  readonly names: ReadonlyMap<string, string>;
  /** Encerramento antecipado pelo jogador (D1). Sem pausa. */
  readonly onEnd: () => void;
}

/** Tela 3: o tema é o protagonista; o cronômetro fica discreto no cabeçalho. */
export function ResearchScreen({ match, countdown, now, names, onEnd }: ResearchScreenProps) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(true);
  useDocumentTitle(RESEARCH_COPY.documentTitle(formatClock(remainingMs(countdown, now))));

  return (
    <div className="screen screen--research">
      <BrandHeader>
        <StageTimer countdown={countdown} now={now} stageLabel={RESEARCH_COPY.stage} />
      </BrandHeader>

      <main className="research">
        <TopicHeading topic={match.topic} names={names} headingRef={headingRef} />

        <footer className="research__footer">
          <p className="research__hint">{RESEARCH_COPY.hint}</p>
          <Button variant="quiet" onClick={onEnd}>
            {RESEARCH_COPY.end}
          </Button>
        </footer>
      </main>
    </div>
  );
}
