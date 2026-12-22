import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Content } from '../content/schema';
import { App } from './App';

const drawButton = () => screen.getByRole('button', { name: 'Sortear tema' });
const check = (name: string) => fireEvent.click(screen.getByRole('checkbox', { name }));
const choose = (name: string) => fireEvent.click(screen.getByRole('radio', { name }));

describe('App (interface mínima do motor de temas)', () => {
  beforeEach(() => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('exige a escolha da dificuldade antes de sortear', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Liceu' })).toBeInTheDocument();
    expect(drawButton()).toBeDisabled();
    choose('Médio');
    expect(drawButton()).toBeEnabled();
  });

  it('sorteia um tema dentro dos filtros e exibe título, classificação e direcionamento', () => {
    render(<App />);
    choose('Difícil');
    check('Física');
    fireEvent.click(drawButton());

    expect(screen.getByRole('heading', { level: 2, name: 'Experimento da dupla fenda' })).toBeInTheDocument();
    expect(screen.getByText('Ciências › Física · Difícil')).toBeInTheDocument();
    expect(screen.getByText(/padrão de interferência e o papel da medição/)).toBeInTheDocument();
  });

  it('não repete o tema no sorteio seguinte enquanto houver outros elegíveis', () => {
    render(<App />);
    choose('Difícil');
    check('Sociedade');
    fireEvent.click(drawButton());
    expect(screen.getByRole('heading', { level: 2, name: 'Hipótese da renda permanente' })).toBeInTheDocument();
    fireEvent.click(drawButton());
    expect(screen.getByRole('heading', { level: 2, name: 'Paradoxo da tolerância de Karl Popper' })).toBeInTheDocument();
  });

  it('mostra mensagem clara quando não há temas elegíveis e permite alterar os filtros', () => {
    // Fixture: catálogo sem temas difíceis.
    const catalog: Content = {
      categories: [{ id: 'cat-a', name: 'Categoria A', subcategories: [{ id: 'sub-a1', name: 'Sub A1' }] }],
      topics: [
        {
          id: 'AAA-001',
          title: 'Tema fácil',
          guidance: 'Investigue o tema fácil.',
          categoryId: 'cat-a',
          subcategoryId: 'sub-a1',
          difficulty: 'easy',
        },
      ],
    };
    render(<App catalog={catalog} />);
    choose('Difícil');
    fireEvent.click(drawButton());
    expect(screen.getByRole('alert')).toHaveTextContent('Nenhum tema disponível para esses filtros');
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();

    choose('Fácil');
    fireEvent.click(drawButton());
    expect(screen.getByRole('heading', { level: 2, name: 'Tema fácil' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
