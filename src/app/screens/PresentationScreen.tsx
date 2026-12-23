import type { CatalogView } from '../../content/localize';
import type { Topic } from '../../content/schema';
import { formatClock, remainingMs, type Countdown } from '../../core/countdown';
import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { Emblem } from '../components/Emblem';
import { NotesPanel } from '../components/NotesPanel';
import { StageTimer } from '../components/StageTimer';
import { useI18n } from '../i18n/i18n';
import { useDocumentTitle } from '../hooks/use-document-title';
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
          <span>{t.presentation.topicLabel}</span>{' '}
          <span lang={langIfDifferent(localized.lang, view.locale)}>{localized.title}</span>
        </p>
        <div className="presentation__notes">
          <NotesPanel value={notes} onChange={onNotesChange} defaultOpen={false} />
        </div>
        <Button variant="quiet" onClick={onEnd} className="presentation__end">
          {t.presentation.end}
        </Button>
      </main>
    </div>
  );
}
