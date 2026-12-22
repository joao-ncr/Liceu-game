import type { Ref } from 'react';
import type { CatalogView } from '../../content/localize';
import type { Topic } from '../../content/schema';
import { useI18n } from '../i18n/i18n';
import { langIfDifferent } from '../i18n/lang';

interface TopicHeadingProps {
  readonly topic: Topic;
  /** Textos do catálogo no idioma atual (com fallback para o português). */
  readonly view: CatalogView;
  /** Recebe o foco ao entrar na tela (anúncio do tema por leitores de tela). */
  readonly headingRef?: Ref<HTMLHeadingElement>;
}

/** Tema sorteado como protagonista: classificação discreta, título e direcionamento. */
export function TopicHeading({ topic, view, headingRef }: TopicHeadingProps) {
  const { t } = useI18n();
  const localized = view.topic(topic);
  const textLang = langIfDifferent(localized.lang, view.locale);
  const labels = [
    view.name(topic.categoryId),
    view.name(topic.subcategoryId),
    { text: t.difficulty[topic.difficulty], lang: view.locale },
  ];

  return (
    <div className="topic-heading">
      <ul className="topic-heading__labels" aria-label={t.topic.classification}>
        {labels.map((label) => (
          <li key={label.text} lang={langIfDifferent(label.lang, view.locale)}>
            {label.text}
          </li>
        ))}
      </ul>
      <h1 ref={headingRef} tabIndex={-1} className="topic-heading__title" lang={textLang}>
        {localized.title}
      </h1>
      <p className="topic-heading__guidance" lang={textLang}>
        {localized.guidance}
      </p>
      {textLang && <p className="topic-heading__note">{t.topic.untranslated}</p>}
      <span className="ochre-rule" aria-hidden="true" />
    </div>
  );
}
