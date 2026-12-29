import type { CatalogView } from '../../content/localize';
import type { Topic } from '../../content/schema';
import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { Emblem } from '../components/Emblem';
import { hasThemeIllustration, ThemeIllustration } from '../components/illustrations/theme/ThemeIllustration';
import { SiteFooter } from '../components/SiteFooter';
import { useHeadingFocus } from '../hooks/use-heading-focus';
import { useI18n } from '../i18n/i18n';
import { langIfDifferent } from '../i18n/lang';

interface CuriosityScreenProps {
  /** Tema da partida atual: a curiosidade é dele, nunca de um novo sorteio. */
  readonly topic: Topic;
  readonly view: CatalogView;
  readonly onContinue: () => void;
}

/**
 * "Você sabia?": curiosidade factual do tema, entre a apresentação encerrada e a
 * tela final. Sem cronômetro, pergunta, pontuação ou avaliação.
 */
export function CuriosityScreen({ topic, view, onContinue }: CuriosityScreenProps) {
  const { t } = useI18n();
  const headingRef = useHeadingFocus<HTMLHeadingElement>(true);
  const localized = view.topic(topic);
  const textLang = langIfDifferent(localized.lang, view.locale);

  return (
    <div className="screen screen--transition">
      <BrandHeader page="curiosity" />
      <main className="transition curiosity">
        {hasThemeIllustration(topic.subcategoryId) ? (
          <div className="curiosity__art">
            <ThemeIllustration subcategoryId={topic.subcategoryId} mode="live" />
          </div>
        ) : (
          <Emblem sprite="book" />
        )}
        <h1 ref={headingRef} tabIndex={-1}>
          {t.curiosity.title}
        </h1>
        <p className="presentation__topic">
          <span>{t.curiosity.topicLabel}</span> <span lang={textLang}>{localized.title}</span>
        </p>
        <p className="curiosity__text" lang={textLang}>
          {localized.curiosity}
        </p>
        {localized.source && (
          <p className="curiosity__source">
            {t.curiosity.source}{' '}
            <a href={localized.source.url} target="_blank" rel="noopener noreferrer">
              {localized.source.label}
              <span className="visually-hidden"> {t.links.newTab}</span>
            </a>
          </p>
        )}
        <Button trailingIcon="arrow-right" onClick={onContinue}>
          {t.curiosity.continue}
        </Button>
      </main>
      <SiteFooter />
    </div>
  );
}
