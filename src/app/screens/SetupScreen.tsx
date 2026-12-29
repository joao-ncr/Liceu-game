import type { CatalogView } from '../../content/localize';
import type { Category } from '../../content/schema';
import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { DifficultyPicker } from '../components/DifficultyPicker';
import { PixelSprite } from '../components/pixel/PixelSprite';
import { SiteFooter } from '../components/SiteFooter';
import { SiteLinks } from '../components/SiteLinks';
import { TopicFilters } from '../components/TopicFilters';
import { useI18n } from '../i18n/i18n';
import { useHeadingFocus } from '../hooks/use-heading-focus';
import { toggleId, type MatchSelection } from '../selection';

interface SetupScreenProps {
  readonly categories: readonly Category[];
  /** Nomes de categorias e subcategorias no idioma atual. */
  readonly view: CatalogView;
  readonly selection: MatchSelection;
  readonly onSelectionChange: (selection: MatchSelection) => void;
  /** Último sorteio não encontrou temas elegíveis para a seleção atual. */
  readonly noEligibleTopics: boolean;
  readonly onStart: () => void;
  readonly onBack: () => void;
  readonly onOpenRules: () => void;
  readonly focusHeading: boolean;
}

export function SetupScreen({
  categories,
  view,
  selection,
  onSelectionChange,
  noEligibleTopics,
  onStart,
  onBack,
  onOpenRules,
  focusHeading,
}: SetupScreenProps) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(focusHeading);
  const { t } = useI18n();
  const canStart = selection.difficulty !== null;

  let status: { text: string; alert: boolean } | null = null;
  if (!canStart) status = { text: t.setup.needsDifficulty, alert: false };
  else if (noEligibleTopics) status = { text: t.setup.noEligibleTopics, alert: true };

  return (
    <div className="screen screen--setup">
      <BrandHeader page="setup">
        <SiteLinks onOpenRules={onOpenRules} />
      </BrandHeader>

      <main className="setup">
        <div className="setup__main">
          <Button variant="quiet" leadingIcon="arrow-left" onClick={onBack} className="setup__back">
            {t.setup.back}
          </Button>

          <header className="setup__header">
            <PixelSprite name="star" scale={3} />
            <h1 id="setup-title" ref={headingRef} tabIndex={-1}>
              {t.setup.title}
            </h1>
            <p className="setup__subtitle">{t.setup.subtitle}</p>
          </header>

          <DifficultyPicker
            value={selection.difficulty}
            onChange={(difficulty) => onSelectionChange({ ...selection, difficulty })}
          />

          <TopicFilters
            categories={categories}
            view={view}
            categoryIds={selection.categoryIds}
            subcategoryIds={selection.subcategoryIds}
            onToggleCategory={(id) =>
              onSelectionChange({ ...selection, categoryIds: toggleId(selection.categoryIds, id) })
            }
            onToggleSubcategory={(id) =>
              onSelectionChange({ ...selection, subcategoryIds: toggleId(selection.subcategoryIds, id) })
            }
            onClear={() => onSelectionChange({ ...selection, categoryIds: [], subcategoryIds: [] })}
          />
        </div>

        <aside className="setup__aside">
          <PixelSprite name="saturn" scale={3} />
          <Button
            trailingIcon="arrow-right"
            onClick={onStart}
            disabled={!canStart}
            aria-describedby={status ? 'setup-status' : undefined}
          >
            {t.setup.start}
          </Button>
          {/* Região viva sempre montada: leitores de tela só anunciam mudanças de conteúdo. */}
          <p
            id="setup-status"
            className={['setup__status', status?.alert && 'setup__status--alert'].filter(Boolean).join(' ')}
            role={status?.alert ? 'alert' : undefined}
            aria-live="polite"
          >
            {status?.text}
          </p>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}
