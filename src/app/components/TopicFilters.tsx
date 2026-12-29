import type { CatalogView } from '../../content/localize';
import type { Category } from '../../content/schema';
import { langIfDifferent } from '../i18n/lang';
import { useI18n } from '../i18n/i18n';
import { categorySprite } from './category-sprites';
import { Icon } from './Icon';
import { PixelSprite } from './pixel/PixelSprite';

interface TopicFiltersProps {
  readonly categories: readonly Category[];
  readonly view: CatalogView;
  readonly categoryIds: readonly string[];
  readonly subcategoryIds: readonly string[];
  readonly onToggleCategory: (id: string) => void;
  readonly onToggleSubcategory: (id: string) => void;
  readonly onClear: () => void;
}

/**
 * Diretório expansível (recolhido por padrão) que apenas registra as seleções.
 * A interpretação delas (nenhuma = todas, categoria inclui subcategorias, união)
 * é responsabilidade exclusiva de filterTopics/drawTopic no núcleo.
 */
export function TopicFilters({
  categories,
  view,
  categoryIds,
  subcategoryIds,
  onToggleCategory,
  onToggleSubcategory,
  onClear,
}: TopicFiltersProps) {
  const { t } = useI18n();
  const selectedCount = categoryIds.length + subcategoryIds.length;
  const langOf = (id: string) => langIfDifferent(view.name(id).lang, view.locale);

  return (
    <details className="topic-filters">
      <summary className="topic-filters__summary">
        <Icon name="filter" size={18} />
        <span className="topic-filters__title">{t.setup.filtersTitle}</span>
        <span className="topic-filters__count">
          {selectedCount === 0 ? t.setup.filtersAll : t.setup.selectedFilters(selectedCount)}
        </span>
        <Icon name="chevron-down" size={18} className="topic-filters__chevron" />
      </summary>

      <div className="topic-filters__content">
        <p className="topic-filters__hint">{t.setup.filtersHint}</p>

        <div className="topic-filters__groups">
          {categories.map((category) => (
            <fieldset key={category.id} className="filter-group">
              <legend className="visually-hidden" lang={langOf(category.id)}>
                {view.name(category.id).text}
              </legend>
              <span className="filter-group__art">
                <PixelSprite name={categorySprite(category.id)} scale={3} />
              </span>
              <label className="checkbox checkbox--category">
                <input
                  type="checkbox"
                  checked={categoryIds.includes(category.id)}
                  onChange={() => onToggleCategory(category.id)}
                />
                <span lang={langOf(category.id)}>{view.name(category.id).text}</span>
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
                      <span lang={langOf(subcategory.id)}>{view.name(subcategory.id).text}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
          ))}
        </div>

        {selectedCount > 0 && (
          <button type="button" className="text-link topic-filters__clear" onClick={onClear}>
            {t.setup.filtersClear}
          </button>
        )}
      </div>
    </details>
  );
}
