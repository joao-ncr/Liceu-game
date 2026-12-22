import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createCatalogView } from '../../content/localize';
import type { Category } from '../../content/schema';
import { TopicFilters } from './TopicFilters';

const categories: Category[] = [
  { id: 'cat-a', name: 'Categoria A', subcategories: [{ id: 'sub-a1', name: 'Sub A1' }] },
];
const view = createCatalogView({ categories, topics: [] }, {}, 'pt-BR');

function setup(categoryIds: string[] = [], subcategoryIds: string[] = []) {
  const handlers = { onToggleCategory: vi.fn(), onToggleSubcategory: vi.fn(), onClear: vi.fn() };
  render(
    <TopicFilters
      categories={categories}
      view={view}
      categoryIds={categoryIds}
      subcategoryIds={subcategoryIds}
      {...handlers}
    />,
  );
  return handlers;
}

describe('TopicFilters', () => {
  it('usa checkboxes que apenas comunicam a seleção', () => {
    const handlers = setup();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Categoria A' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Sub A1' }));
    expect(handlers.onToggleCategory).toHaveBeenCalledWith('cat-a');
    expect(handlers.onToggleSubcategory).toHaveBeenCalledWith('sub-a1');
  });

  it('resume a seleção e só oferece limpar quando há filtros', () => {
    setup();
    expect(screen.getByText('Todas as categorias')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).not.toBeInTheDocument();
  });

  it('limpa as seleções', () => {
    const handlers = setup(['cat-a'], ['sub-a1']);
    expect(screen.getByText('2 seleções')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(handlers.onClear).toHaveBeenCalledOnce();
  });
});
