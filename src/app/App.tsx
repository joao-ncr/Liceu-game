import { useState } from 'react';
import { CATALOG } from '../content/catalog';
import type { Content, Topic } from '../content/schema';
import { DIFFICULTIES, type Difficulty } from '../core/difficulty';
import { drawTopic } from '../core/topic-draw';

/**
 * Interface MÍNIMA para validar o motor de temas. NÃO é a interface definitiva
 * do jogo (sem fluxo de partida, cronômetros ou identidade visual).
 */

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Fácil',
  medium: 'Médio',
  hard: 'Difícil',
};

type DrawOutcome = { status: 'drawn'; topic: Topic } | { status: 'no-eligible-topics' };

function toggle(list: readonly string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

export function App({ catalog = CATALOG }: { catalog?: Content }) {
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [subcategoryIds, setSubcategoryIds] = useState<string[]>([]);
  const [drawnIds, setDrawnIds] = useState<ReadonlySet<string>>(new Set());
  const [outcome, setOutcome] = useState<DrawOutcome | null>(null);

  const names = new Map(
    catalog.categories.flatMap((c) => [[c.id, c.name] as const, ...c.subcategories.map((s) => [s.id, s.name] as const)]),
  );

  function handleDraw() {
    if (!difficulty) return;
    const result = drawTopic(catalog.topics, { difficulty, categoryIds, subcategoryIds }, drawnIds);
    if (result.status === 'drawn') {
      setDrawnIds(result.drawnIds);
      setOutcome({ status: 'drawn', topic: result.topic });
    } else {
      setOutcome(result);
    }
  }

  return (
    <main className="shell">
      <h1>Liceu</h1>

      <fieldset>
        <legend>Dificuldade</legend>
        {DIFFICULTIES.map((value) => (
          <label key={value} className="option">
            <input
              type="radio"
              name="difficulty"
              checked={difficulty === value}
              onChange={() => setDifficulty(value)}
            />
            {DIFFICULTY_LABELS[value]}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend>Categorias (nenhuma marcada = todas)</legend>
        {catalog.categories.map((category) => (
          <div key={category.id}>
            <label className="option">
              <input
                type="checkbox"
                checked={categoryIds.includes(category.id)}
                onChange={() => setCategoryIds((ids) => toggle(ids, category.id))}
              />
              {category.name}
            </label>
            <div className="nested">
              {category.subcategories.map((subcategory) => (
                <label key={subcategory.id} className="option">
                  <input
                    type="checkbox"
                    checked={subcategoryIds.includes(subcategory.id)}
                    onChange={() => setSubcategoryIds((ids) => toggle(ids, subcategory.id))}
                  />
                  {subcategory.name}
                </label>
              ))}
            </div>
          </div>
        ))}
      </fieldset>

      <button type="button" onClick={handleDraw} disabled={!difficulty}>
        Sortear tema
      </button>
      {!difficulty && <p>Escolha uma dificuldade para sortear.</p>}

      <section aria-live="polite">
        {outcome?.status === 'drawn' && (
          <article>
            <h2>{outcome.topic.title}</h2>
            <p>
              {names.get(outcome.topic.categoryId)} › {names.get(outcome.topic.subcategoryId)} ·{' '}
              {DIFFICULTY_LABELS[outcome.topic.difficulty]}
            </p>
            <p>{outcome.topic.guidance}</p>
          </article>
        )}
        {outcome?.status === 'no-eligible-topics' && (
          <p role="alert">Nenhum tema disponível para esses filtros. Altere a dificuldade ou as categorias.</p>
        )}
      </section>
    </main>
  );
}
