import type { CatalogView } from '../../content/localize';
import type { Topic } from '../../content/schema';
import { formatClock, remainingMs, type Countdown } from '../../core/countdown';
import type { PreparedMatch } from '../../core/match';
import { AudienceView } from '../components/AudienceView';
import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { NotesPanel } from '../components/NotesPanel';
import { hasThemeIllustration, ThemeIllustration } from '../components/illustrations/theme/ThemeIllustration';
import { SiteFooter } from '../components/SiteFooter';
import { StageTimer } from '../components/StageTimer';
import { TopicHeading } from '../components/TopicHeading';
import { useI18n } from '../i18n/i18n';
import { useDocumentTitle } from '../hooks/use-document-title';
import { useAudienceMode } from '../hooks/use-audience-mode';
import { useHeadingFocus } from '../hooks/use-heading-focus';

interface ResearchScreenProps {
  readonly match: PreparedMatch<Topic>;
  readonly countdown: Countdown;
  readonly now: number;
  readonly view: CatalogView;
  /** Notas efêmeras da partida (estado em memória do App). */
  readonly notes: string;
  readonly onNotesChange: (notes: string) => void;
  /** Encerramento antecipado pelo jogador (D1). Sem pausa. */
  readonly onEnd: () => void;
}

/** Tela 3: o tema é o protagonista; o cronômetro fica discreto no cabeçalho. */
export function ResearchScreen({ match, countdown, now, view, notes, onNotesChange, onEnd }: ResearchScreenProps) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(true);
  const { t } = useI18n();
  useDocumentTitle(t.research.documentTitle(formatClock(remainingMs(countdown, now))));
  const { active: audienceActive, enter: enterAudience, exit: exitAudience, containerRef: audienceRef, toggleRef: audienceToggleRef } =
    useAudienceMode<HTMLDivElement, HTMLButtonElement>();

  if (audienceActive) {
    return (
      <div className="screen screen--audience">
        <AudienceView
          containerRef={audienceRef}
          topic={match.topic}
          view={view}
          countdown={countdown}
          now={now}
          stageLabel={t.research.stage}
          stageTitle={t.audience.researchTitle}
          showGuidance
          art={hasThemeIllustration(match.topic.subcategoryId) ? <ThemeIllustration subcategoryId={match.topic.subcategoryId} mode="still" /> : undefined}
          onExit={exitAudience}
        />
      </div>
    );
  }

  return (
    <div className="screen screen--research">
      <BrandHeader page="research">
        <StageTimer countdown={countdown} now={now} stageLabel={t.research.stage} />
      </BrandHeader>

      <main className={hasThemeIllustration(match.topic.subcategoryId) ? 'research research--with-art' : 'research'}>
        <div className="research__content">
          <TopicHeading topic={match.topic} view={view} headingRef={headingRef} />
          <NotesPanel value={notes} onChange={onNotesChange} defaultOpen />
        </div>
        <div className="research__art">
          <ThemeIllustration subcategoryId={match.topic.subcategoryId} mode="intro" />
        </div>

        <footer className="research__footer">
          <p className="research__hint">{t.research.hint}</p>
          <div className="stage-actions">
            <Button variant="quiet" leadingIcon="board" ref={audienceToggleRef} onClick={enterAudience}>
              {t.audience.enter}
            </Button>
            <Button variant="quiet" onClick={onEnd}>
              {t.research.end}
            </Button>
          </div>
        </footer>
      </main>
      <SiteFooter scenery={false} />
    </div>
  );
}
