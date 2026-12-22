import type { Category } from '../../content/schema';
import { SETUP_COPY, selectedFiltersLabel } from '../copy';
import { Icon } from './Icon';

interface TopicFiltersProps {
  readonly categories: readonly Category[];
  readonly categoryIds: readonly string[];
  readonly subcategoryIds: readonly string[];
  readonly onToggleCategory: (id: string) => void;
  readonly onToggleSubcategory: (id: string) => void;
  readonly onClear: () => void;
}

/**
 * Painel expansível (recolhido por padrão) que apenas registra as seleções.
 * A interpretação delas (nenhuma = todas, categoria inclui subcategorias, união)
 * é responsabilidade exclusiva de filterTopics/drawTopic no núcleo.
 */
export function TopicFilters({
  categories,
  categoryIds,
  subcategoryIds,
  onToggleCategory,
  onToggleSubcategory,
  onClear,
}: TopicFiltersProps) {
  const selectedCount = categoryIds.length + subcategoryIds.length;

  return (
    <details className="topic-filters">
      <summary className="topic-filters__summary">
        <Icon name="filter" size={18} />
        <span className="topic-filters__title">{SETUP_COPY.filtersTitle}</span>
        <span className="topic-filters__count">{selectedFiltersLabel(selectedCount)}</span>
        <Icon name="chevron-down" size={18} className="topic-filters__chevron" />
      </summary>

      <div className="topic-filters__content">
        <p className="topic-filters__hint">{SETUP_COPY.filtersHint}</p>

        <div className="topic-filters__groups">
          {categories.map((category) => (
            <fieldset key={category.id} className="filter-group">
              <legend className="visually-hidden">{category.name}</legend>
              <label className="checkbox checkbox--category">
                <input
                  type="checkbox"
                  checked={categoryIds.includes(category.id)}
                  onChange={() => onToggleCategory(category.id)}
                />
                <span>{category.name}</span>
              </label>
              <ul className="filter-group__subcategories">
                {category.subcategories.map((subcategory) => (
                  <li key={subcategory.id}>
                    <label className="checkbox">
                      <input
                        type="checkbox"
                        checked={subcategoryIds.includes(subcategory.id)}
                        onChange={() => onToggleSubcategory(subcategory.id)}
                      />
                      <span>{subcategory.name}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
          ))}
        </div>

        {selectedCount > 0 && (
          <button type="button" className="text-link topic-filters__clear" onClick={onClear}>
            {SETUP_COPY.filtersClear}
          </button>
        )}
      </div>
    </details>
  );
}
