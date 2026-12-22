import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CATALOG } from '../content/catalog';
import type { Content } from '../content/schema';
import { App } from './App';

// Fixture de teste (NÃO é o catálogo real): pequena o bastante para prever o sorteio.
const FIXTURE: Content = {
  categories: [
    {
      id: 'cat-a',
      name: 'Categoria A',
      subcategories: [
        { id: 'sub-a1', name: 'Sub A1' },
        { id: 'sub-a2', name: 'Sub A2' },
      ],
    },
    { id: 'cat-b', name: 'Categoria B', subcategories: [{ id: 'sub-b1', name: 'Sub B1' }] },
  ],
  topics: [
    { id: 'AAA-001', title: 'Tema A1', guidance: 'Investigue A1.', categoryId: 'cat-a', subcategoryId: 'sub-a1', difficulty: 'easy' },
    { id: 'AAA-002', title: 'Tema A2', guidance: 'Investigue A2.', categoryId: 'cat-a', subcategoryId: 'sub-a2', difficulty: 'easy' },
    { id: 'BBB-001', title: 'Tema B1', guidance: 'Investigue B1.', categoryId: 'cat-b', subcategoryId: 'sub-b1', difficulty: 'easy' },
    { id: 'BBB-002', title: 'Tema B2', guidance: 'Investigue B2.', categoryId: 'cat-b', subcategoryId: 'sub-b1', difficulty: 'hard' },
  ],
};

const first = () => 0;
const click = (role: 'button' | 'radio' | 'checkbox', name: string | RegExp) =>
  fireEvent.click(screen.getByRole(role, { name }));
const startButton = () => screen.getByRole('button', { name: /iniciar jogo/i });
const openFilters = () => fireEvent.click(screen.getByText('Filtros opcionais'));

function renderAtSetup(catalog: Content = FIXTURE, random: () => number = first) {
  render(<App catalog={catalog} random={random} />);
  click('button', /começar/i);
}

describe('Home', () => {
  it('apresenta identidade, assinatura, descrição e a ação principal', () => {
    render(<App catalog={FIXTURE} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Liceu' })).toBeInTheDocument();
    expect(screen.getByText('Pesquise. Aprenda. Apresente.')).toBeInTheDocument();
    expect(screen.getByText(/explorar temas curiosos/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /começar/i })).toBeInTheDocument();
  });

  it('oferece regras, GitHub e LinkedIn; documentação fica oculta até ter URL', () => {
    render(<App catalog={FIXTURE} />);
    expect(screen.getByRole('button', { name: 'Regras' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /github/i })).toHaveAttribute('href', 'https://github.com/joao-ncr');
    expect(screen.getByRole('link', { name: /linkedin/i })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/joao-ncr/',
    );
    expect(screen.queryByRole('link', { name: /documentação/i })).not.toBeInTheDocument();
  });

  it('abre as regras em painel interno com as durações aprovadas e devolve o foco ao fechar', () => {
    render(<App catalog={FIXTURE} />);
    const opener = screen.getByRole('button', { name: 'Regras' });
    opener.focus();
    fireEvent.click(opener);

    const dialog = screen.getByRole('dialog', { name: 'Como jogar' });
    const easyRow = within(dialog).getByRole('row', { name: /fácil/i });
    expect(easyRow).toHaveTextContent('15 min');
    expect(easyRow).toHaveTextContent('5 min');

    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });
});

describe('Preparação da partida', () => {
  it('navega da home para a preparação e volta, movendo o foco para o título da tela', () => {
    renderAtSetup();
    const title = screen.getByRole('heading', { level: 1, name: 'Escolha a dificuldade' });
    expect(title).toHaveFocus();

    click('button', /voltar/i);
    expect(screen.getByRole('heading', { level: 1, name: 'Liceu' })).toHaveFocus();
  });

  it('exige a escolha da dificuldade antes de iniciar', () => {
    renderAtSetup();
    expect(startButton()).toBeDisabled();
    expect(screen.getByText('Escolha uma dificuldade para iniciar.')).toBeInTheDocument();

    click('radio', /médio/i);
    expect(startButton()).toBeEnabled();
    expect(screen.getByRole('radio', { name: /médio/i })).toBeChecked();
  });

  it('mostra as três dificuldades com as durações aprovadas', () => {
    renderAtSetup();
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    const easy = screen.getByRole('radio', { name: /fácil/i }).closest('label');
    expect(easy).toHaveTextContent('15 min de pesquisa');
    expect(easy).toHaveTextContent('5 min de apresentação');
  });

  it('mantém os filtros recolhidos inicialmente e os expande sob demanda', () => {
    renderAtSetup();
    const details = screen.getByText('Filtros opcionais').closest('details');
    expect(details).not.toHaveAttribute('open');
    openFilters();
    expect(details).toHaveAttribute('open');
    expect(screen.getByText('Todas as categorias')).toBeInTheDocument();
  });

  it('preserva as escolhas ao ir à home e voltar', () => {
    renderAtSetup();
    click('radio', /difícil/i);
    openFilters();
    click('checkbox', 'Sub A2');
    click('button', /voltar/i);
    click('button', /começar/i);

    expect(screen.getByRole('radio', { name: /difícil/i })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Sub A2' })).toBeChecked();
    expect(screen.getByText('1 seleção')).toBeInTheDocument();
  });
});

describe('Integração com o motor de temas', () => {
  it('sorteia dentro dos filtros e exibe título, classificação e direcionamento', () => {
    renderAtSetup(FIXTURE, () => 0.99);
    click('radio', /fácil/i);
    openFilters();
    click('checkbox', 'Sub A2');
    fireEvent.click(startButton());

    expect(screen.getByRole('heading', { level: 1, name: 'Tema A2' })).toHaveFocus();
    expect(screen.getByRole('list', { name: 'Classificação do tema' })).toHaveTextContent(
      /Categoria A.*Sub A2.*Fácil/,
    );
    expect(screen.getByText('Investigue A2.')).toBeInTheDocument();
  });

  it('categoria principal inclui suas subcategorias (regra aplicada pelo motor)', () => {
    renderAtSetup(FIXTURE, () => 0.99);
    click('radio', /fácil/i);
    openFilters();
    click('checkbox', 'Categoria B');
    fireEvent.click(startButton());
    expect(screen.getByRole('heading', { level: 1, name: 'Tema B1' })).toBeInTheDocument();
  });

  it('não repete o tema na partida seguinte enquanto houver outros elegíveis', () => {
    renderAtSetup();
    click('radio', /fácil/i);
    fireEvent.click(startButton());
    expect(screen.getByRole('heading', { level: 1, name: 'Tema A1' })).toBeInTheDocument();

    click('button', /voltar ao início/i);
    click('button', /começar/i);
    fireEvent.click(startButton());
    expect(screen.getByRole('heading', { level: 1, name: 'Tema A2' })).toBeInTheDocument();
  });

  it('informa ausência de temas elegíveis, mantém as escolhas e limpa o aviso ao alterá-las', () => {
    renderAtSetup();
    click('radio', /difícil/i);
    openFilters();
    click('checkbox', 'Categoria A');
    fireEvent.click(startButton());

    expect(screen.getByRole('alert')).toHaveTextContent(/nenhum tema disponível/i);
    expect(screen.getByRole('heading', { level: 1, name: 'Escolha a dificuldade' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Categoria A' })).toBeChecked();

    click('checkbox', 'Categoria A');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    fireEvent.click(startButton());
    expect(screen.getByRole('heading', { level: 1, name: 'Tema B2' })).toBeInTheDocument();
  });

  it('funciona com o catálogo real', () => {
    renderAtSetup(CATALOG);
    click('radio', /médio/i);
    fireEvent.click(startButton());
    const drawn = CATALOG.topics.filter((topic) => topic.difficulty === 'medium');
    const title = screen.getByRole('heading', { level: 1 }).textContent;
    expect(drawn.map((topic) => topic.title)).toContain(title);
  });
});
