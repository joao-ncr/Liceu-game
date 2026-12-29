import type { CatalogView } from '../../content/localize';
import type { Topic } from '../../content/schema';
import { formatClock, remainingMs, type Countdown } from '../../core/countdown';
import { AudienceView } from '../components/AudienceView';
import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { Emblem } from '../components/Emblem';
import { NotesPanel } from '../components/NotesPanel';
import { hasThemeIllustration, ThemeIllustration } from '../components/illustrations/theme/ThemeIllustration';
import { SiteFooter } from '../components/SiteFooter';
import { StageTimer } from '../components/StageTimer';
import { useI18n } from '../i18n/i18n';
import { useDocumentTitle } from '../hooks/use-document-title';
import { useAudienceMode } from '../hooks/use-audience-mode';
import { useHeadingFocus } from '../hooks/use-heading-focus';
import { langIfDifferent } from '../i18n/lang';

interface PresentationScreenProps {
  readonly topic: Topic;
  readonly view: CatalogView;
  readonly countdown: Countdown;
  readonly now: number;
  /** Notas da pesquisa, para consulta durante a fala (recolhidas por padrão). */
  readonly notes: string;
  readonly onNotesChange: (notes: string) => void;
  /** Encerramento antecipado pelo jogador (D1). Sem pausa, gravação ou avaliação. */
  readonly onEnd: () => void;
}

/** Tela 5: indica claramente o início da apresentação; o tempo restante em destaque. */
export function PresentationScreen({ topic, view, countdown, now, notes, onNotesChange, onEnd }: PresentationScreenProps) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(true);
  const localized = view.topic(topic);
  const { t } = useI18n();
  useDocumentTitle(t.presentation.documentTitle(formatClock(remainingMs(countdown, now))));
  const { active: audienceActive, enter: enterAudience, exit: exitAudience, containerRef: audienceRef, toggleRef: audienceToggleRef } =
    useAudienceMode<HTMLDivElement, HTMLButtonElement>();

  if (audienceActive) {
    return (
      <div className="screen screen--audience">
        <AudienceView
          containerRef={audienceRef}
          topic={topic}
          view={view}
          countdown={countdown}
          now={now}
          stageLabel={t.presentation.stage}
          stageTitle={t.audience.presentationTitle}
          showGuidance={false}
          art={hasThemeIllustration(topic.subcategoryId) ? <ThemeIllustration subcategoryId={topic.subcategoryId} mode="still" /> : undefined}
          onExit={exitAudience}
        />
      </div>
    );
  }

  return (
    <div className="screen screen--presentation">
      <BrandHeader page="presentation">
        <StageTimer countdown={countdown} now={now} stageLabel={t.presentation.stage} />
      </BrandHeader>
      <main className="transition presentation">
        {hasThemeIllustration(topic.subcategoryId) ? (
          <div className="presentation__art">
            <ThemeIllustration subcategoryId={topic.subcategoryId} mode="still" />
          </div>
        ) : (
          <Emblem sprite="mic" />
        )}
        <h1 ref={headingRef} tabIndex={-1}>
          {t.presentation.title}
        </h1>
        <p className="transition__message">{t.presentation.message}</p>
        <p className="presentation__topic">
          <span>{t.presentation.topicLabel}</span>{' '}
          <span lang={langIfDifferent(localized.lang, view.locale)}>{localized.title}</span>
        </p>
        <div className="presentation__notes">
          <NotesPanel value={notes} onChange={onNotesChange} defaultOpen={false} />
        </div>
        <div className="stage-actions presentation__end">
          <Button variant="quiet" leadingIcon="board" ref={audienceToggleRef} onClick={enterAudience}>
            {t.audience.enter}
          </Button>
          <Button variant="quiet" onClick={onEnd}>
            {t.presentation.end}
          </Button>
        </div>
      </main>
      <SiteFooter scenery={false} />
    </div>
  );
}
