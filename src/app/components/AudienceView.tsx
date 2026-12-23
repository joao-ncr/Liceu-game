import type { ReactNode, Ref } from 'react';
import type { CatalogView } from '../../content/localize';
import type { Topic } from '../../content/schema';
import type { Countdown } from '../../core/countdown';
import { useHeadingFocus } from '../hooks/use-heading-focus';
import { useI18n } from '../i18n/i18n';
import { langIfDifferent } from '../i18n/lang';
import { Button } from './Button';
import { StageTimer } from './StageTimer';

interface AudienceViewProps {
  readonly containerRef: Ref<HTMLDivElement>;
  readonly topic: Topic;
  readonly view: CatalogView;
  readonly countdown: Countdown;
  readonly now: number;
  /** Nome da etapa para o cronômetro (ex.: "pesquisa"). */
  readonly stageLabel: string;
  /** Rótulo visível da etapa (ex.: "Pesquisa em andamento"). */
  readonly stageTitle: string;
  /** Na pesquisa a plateia acompanha também o direcionamento; na apresentação, só o tema. */
  readonly showGuidance: boolean;
  /** Ilustração temática opcional (estática). */
  readonly art?: ReactNode;
  readonly onExit: () => void;
}

/**
 * Visão limpa para quem assiste: tema grande e cronômetro discreto. As notas ficam de
 * fora (são de quem apresenta). Usa o mesmo cronômetro da etapa, então o tempo, o alerta
 * do último minuto e a transição automática não mudam.
 */
export function AudienceView({
  containerRef,
  topic,
  view,
  countdown,
  now,
  stageLabel,
  stageTitle,
  showGuidance,
  art,
  onExit,
}: AudienceViewProps) {
  const { t } = useI18n();
  const headingRef = useHeadingFocus<HTMLHeadingElement>(true);
  const localized = view.topic(topic);
  const textLang = langIfDifferent(localized.lang, view.locale);

  return (
    <div ref={containerRef} className="audience">
      <div className="audience__bar">
        <StageTimer countdown={countdown} now={now} stageLabel={stageLabel} />
        <Button variant="quiet" leadingIcon="close" onClick={onExit}>
          {t.audience.exit}
        </Button>
      </div>
      <main className="audience__main">
        {art && <div className="audience__art">{art}</div>}
        <p className="audience__stage">{stageTitle}</p>
        <h1 ref={headingRef} tabIndex={-1} className="audience__title" lang={textLang}>
          {localized.title}
        </h1>
        {showGuidance && (
          <p className="audience__guidance" lang={textLang}>
            {localized.guidance}
          </p>
        )}
        <p className="audience__meta">
          <span lang={langIfDifferent(view.name(topic.categoryId).lang, view.locale)}>
            {view.name(topic.categoryId).text}
          </span>
          <span aria-hidden="true"> · </span>
          <span>{t.difficulty[topic.difficulty]}</span>
        </p>
      </main>
      <p className="audience__hint">{t.audience.hint}</p>
    </div>
  );
}
