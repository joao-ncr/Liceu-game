import type { Ref } from 'react';
import type { Topic } from '../../content/schema';
import { DIFFICULTY_COPY } from '../copy';

interface TopicHeadingProps {
  readonly topic: Topic;
  /** Índice id → nome de categorias e subcategorias. */
  readonly names: ReadonlyMap<string, string>;
  /** Recebe o foco ao entrar na tela (anúncio do tema por leitores de tela). */
  readonly headingRef?: Ref<HTMLHeadingElement>;
}

/** Tema sorteado como protagonista: classificação discreta, título e direcionamento. */
export function TopicHeading({ topic, names, headingRef }: TopicHeadingProps) {
  const labels = [
    names.get(topic.categoryId) ?? topic.categoryId,
    names.get(topic.subcategoryId) ?? topic.subcategoryId,
    DIFFICULTY_COPY[topic.difficulty].label,
  ];

  return (
    <div className="topic-heading">
      <ul className="topic-heading__labels" aria-label="Classificação do tema">
        {labels.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ul>
      <h1 ref={headingRef} tabIndex={-1} className="topic-heading__title">
        {topic.title}
      </h1>
      <p className="topic-heading__guidance">{topic.guidance}</p>
      <span className="ochre-rule" aria-hidden="true" />
    </div>
  );
}
