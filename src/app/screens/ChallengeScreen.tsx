import type { ReactNode } from 'react';
import type { CatalogView } from '../../content/localize';
import type { Topic } from '../../content/schema';
import { DIFFICULTY_CONFIG } from '../../core/difficulty';
import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { Emblem } from '../components/Emblem';
import { SiteFooter } from '../components/SiteFooter';
import { useHeadingFocus } from '../hooks/use-heading-focus';
import { useI18n } from '../i18n/i18n';
import { langIfDifferent } from '../i18n/lang';

interface ChallengeScreenProps {
  /** Tema do link recebido, já validado contra o catálogo. */
  readonly topic: Topic;
  readonly view: CatalogView;
  readonly onAccept: () => void;
  /** Recusar leva à preparação normal, com sorteio. */
  readonly onDecline: () => void;
  readonly onOpenRules: () => void;
  readonly focusHeading: boolean;
  /** Ilustração temática da subcategoria, quando houver. */
  readonly art?: ReactNode;
}

/**
 * Convite de um desafio recebido por link. Mostra o tema e as durações; o
 * direcionamento só aparece ao aceitar, quando o cronômetro da pesquisa começa.
 */
export function ChallengeScreen({ topic, view, onAccept, onDecline, onOpenRules, focusHeading, art }: ChallengeScreenProps) {
  const { t } = useI18n();
  const headingRef = useHeadingFocus<HTMLHeadingElement>(focusHeading);
  const localized = view.topic(topic);
  const category = view.name(topic.categoryId);
  const { researchSeconds, presentationSeconds } = DIFFICULTY_CONFIG[topic.difficulty];

  return (
    <div className="screen screen--transition">
      <BrandHeader page="challenge">
        <Button variant="quiet" onClick={onOpenRules}>
          {t.links.rules}
        </Button>
      </BrandHeader>
      <main className="transition challenge">
        {art ? <div className="challenge__art">{art}</div> : <Emblem sprite="envelope" />}
        <h1 ref={headingRef} tabIndex={-1}>
          {t.challenge.title}
        </h1>
        <p className="transition__message">{t.challenge.message}</p>
        <p className="challenge__topic" lang={langIfDifferent(localized.lang, view.locale)}>
          {localized.title}
        </p>
        <p className="challenge__meta">
          <span lang={langIfDifferent(category.lang, view.locale)}>{category.text}</span>
          <span aria-hidden="true"> · </span>
          <span>{t.difficulty[topic.difficulty]}</span>
          <span aria-hidden="true"> · </span>
          <span>{t.challenge.durations(t.minutes(researchSeconds), t.minutes(presentationSeconds))}</span>
        </p>
        <div className="final__actions">
          <Button trailingIcon="arrow-right" onClick={onAccept}>
            {t.challenge.accept}
          </Button>
          <Button variant="secondary" onClick={onDecline}>
            {t.challenge.decline}
          </Button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
