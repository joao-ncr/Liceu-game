import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CATALOG, TRANSLATIONS } from '../content/catalog';
import type { Locale } from '../content/locale';
import type { Translation } from '../content/schema';
import { FIXTURE, FIXTURE_EN } from '../test/fixtures';
import { App } from './App';
import { LOCALE_STORAGE_KEY } from './i18n/preference';

/**
 * Catálogo nos dois idiomas: sorteio e filtros iguais (dependem só de ids) quando
 * a tradução está completa; em inglês, tema sem tradução não é sorteado; o
 * fallback explícito para o português só aparece ao trocar de idioma no meio da
 * partida.
 */

// Tradução de teste completa (só para este arquivo): todos os temas da FIXTURE.
const FIXTURE_EN_FULL: Translation = {
  ...FIXTURE_EN,
  topics: {
    ...FIXTURE_EN.topics,
    'AAA-002': { title: 'Topic A2', guidance: 'Investigate A2.', curiosity: 'Curiosity A2.' },
    'BBB-001': { title: 'Topic B1', guidance: 'Investigate B1.', curiosity: 'Curiosity B1.' },
    'BBB-002': { title: 'Topic B2', guidance: 'Investigate B2.', curiosity: 'Curiosity B2.' },
  },
};

const T0 = Date.UTC(2026, 0, 1, 12, 0, 0);
const START = { 'pt-BR': 'Começar', en: 'Start' } as const;
const START_GAME = { 'pt-BR': 'Iniciar jogo', en: 'Start game' } as const;
const EASY = { 'pt-BR': /fácil/i, en: /easy/i } as const;
const END_RESEARCH = { 'pt-BR': 'Encerrar pesquisa', en: 'End research' } as const;
const CONTINUE = { 'pt-BR': 'Continuar', en: 'Continue' } as const;
const END_PRESENTATION = { 'pt-BR': 'Encerrar apresentação', en: 'End presentation' } as const;
const CONCLUDE = { 'pt-BR': 'Concluir', en: 'Finish' } as const;
const PLAY_AGAIN = { 'pt-BR': 'Jogar novamente', en: 'Play again' } as const;

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const topicHeading = () => screen.getByRole('heading', { level: 1 });

function renderIn(locale: Locale, props: Partial<Parameters<typeof App>[0]> = {}) {
  localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  return render(<App catalog={FIXTURE} translations={{ en: FIXTURE_EN }} random={() => 0} {...props} />);
}

function startEasy(locale: Locale, filter?: string) {
  click(START[locale]);
  fireEvent.click(screen.getByRole('radio', { name: EASY[locale] }));
  if (filter) fireEvent.click(screen.getByRole('checkbox', { name: filter }));
  click(START_GAME[locale]);
}

function finishMatch(locale: Locale) {
  click(END_RESEARCH[locale]);
  click(CONTINUE[locale]);
  click(END_PRESENTATION[locale]);
  click(CONCLUDE[locale]);
  click(CONTINUE[locale]);
  click(PLAY_AGAIN[locale]);
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Catálogo em inglês', () => {
  it('mostra tema e classificação traduzidos, sem aviso de fallback', () => {
    renderIn('en');
    startEasy('en');
    expect(topicHeading()).toHaveTextContent('Topic A1');
    expect(topicHeading()).not.toHaveAttribute('lang');
    expect(screen.getByText('Investigate A1.')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Topic classification' })).toHaveTextContent(
      /Category A.*Sub A1 \(en\).*Easy/,
    );
    expect(screen.queryByText(/not been translated/)).not.toBeInTheDocument();
  });

  it('não sorteia tema sem tradução: só os traduzidos são elegíveis em inglês', () => {
    renderIn('en');
    startEasy('en', 'Categoria B');
    expect(screen.getByRole('heading', { level: 1, name: 'Choose the difficulty' })).toBeInTheDocument();
    expect(screen.getByText(/No topic is available for this difficulty/)).toBeInTheDocument();
    expect(screen.queryByText('Tema B1')).not.toBeInTheDocument();
  });

  it('com a tradução sem um tema, partidas seguidas em inglês nunca mostram português', () => {
    renderIn('en');
    startEasy('en');
    expect(topicHeading()).toHaveTextContent('Topic A1');
    finishMatch('en');
    click('Start game');
    // Único elegível em inglês: novo ciclo, de novo o tema traduzido.
    expect(topicHeading()).toHaveTextContent('Topic A1');
    expect(screen.queryByText(/not been translated/)).not.toBeInTheDocument();
  });

  it('ao trocar para inglês no meio da partida, tema sem tradução segue em português, marcado', () => {
    renderIn('pt-BR');
    startEasy('pt-BR', 'Categoria B');
    expect(topicHeading()).toHaveTextContent('Tema B1');
    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(topicHeading()).toHaveTextContent('Tema B1');
    expect(topicHeading()).toHaveAttribute('lang', 'pt-BR');
    expect(screen.getByText('Investigue B1.')).toHaveAttribute('lang', 'pt-BR');
    expect(screen.getByText('This topic has not been translated yet and is shown in Portuguese.')).toBeInTheDocument();
    expect(screen.getByText('Categoria B')).toHaveAttribute('lang', 'pt-BR');
  });

  it('usa os nomes traduzidos nos filtros, com lang só no que caiu para o português', () => {
    renderIn('en');
    click('Start');
    expect(screen.getByRole('checkbox', { name: 'Category A' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Sub A2 (en)' })).toBeInTheDocument();
    const labelText = (name: string) => screen.getByRole('checkbox', { name }).nextElementSibling;
    expect(labelText('Category A')).not.toHaveAttribute('lang');
    expect(labelText('Categoria B')).toHaveAttribute('lang', 'pt-BR');
  });

  it('traduz o tema na tela de apresentação', () => {
    renderIn('en');
    startEasy('en');
    click('End research');
    click('Continue');
    expect(screen.getByText('Topic A1')).toBeInTheDocument();
  });

  it('mostra a curiosidade traduzida do tema sorteado e mantém o tema ao trocar de idioma', () => {
    renderIn('en');
    startEasy('en');
    click('End research');
    click('Continue');
    click('End presentation');
    click('Finish');
    expect(screen.getByRole('heading', { level: 1, name: 'Did you know?' })).toHaveFocus();
    expect(screen.getByText('Topic A1')).toBeInTheDocument();
    expect(screen.getByText('Curiosity A1.')).toBeInTheDocument();
    expect(screen.getByText('Source:')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Português (Brasil)' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Você sabia?' })).toBeInTheDocument();
    expect(screen.getByText('Tema A1')).toBeInTheDocument();
    expect(screen.getByText('Curiosidade A1.')).toBeInTheDocument();
    click('Continuar');
    expect(screen.getByRole('heading', { level: 1, name: 'Parabéns!' })).toBeInTheDocument();
  });
});

describe('Sorteio e filtros independentes do idioma', () => {
  /** Ids sorteados em sequência: o título exibido é mapeado de volta ao id do catálogo. */
  function drawSequence(locale: Locale, filter?: { 'pt-BR': string; en: string }) {
    const random = vi.fn().mockReturnValueOnce(0.9).mockReturnValueOnce(0).mockReturnValue(0.5);
    renderIn(locale, { random, translations: { en: FIXTURE_EN_FULL } });
    const titles: string[] = [];
    startEasy(locale, filter?.[locale]);
    for (let round = 0; round < 3; round += 1) {
      titles.push(topicHeading().textContent ?? '');
      finishMatch(locale);
      click(START_GAME[locale]);
    }
    const idOf = (title: string) =>
      FIXTURE.topics.find((t) => t.title === title || FIXTURE_EN_FULL.topics[t.id]?.title === title)?.id;
    return titles.map(idOf);
  }

  it('a mesma aleatoriedade sorteia os mesmos temas, sem repetição, nos dois idiomas', () => {
    const portuguese = drawSequence('pt-BR');
    document.body.innerHTML = '';
    const english = drawSequence('en');
    expect(english).toEqual(portuguese);
    expect(new Set(portuguese).size).toBe(3);
  });

  it('o mesmo filtro (pelo nome em cada idioma) restringe aos mesmos temas', () => {
    const filter = { 'pt-BR': 'Categoria A', en: 'Category A' };
    const portuguese = drawSequence('pt-BR', filter);
    document.body.innerHTML = '';
    const english = drawSequence('en', filter);
    expect(english).toEqual(portuguese);
    expect(english.every((id) => id?.startsWith('AAA-'))).toBe(true);
  });
});

describe('Catálogo real nos dois idiomas', () => {
  function drawMathEasy(locale: Locale, checkbox: string) {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    render(<App catalog={CATALOG} translations={TRANSLATIONS} random={() => 0} />);
    click(START[locale]);
    fireEvent.click(screen.getByRole('radio', { name: EASY[locale] }));
    fireEvent.click(screen.getByRole('checkbox', { name: checkbox }));
    click(START_GAME[locale]);
  }

  it('sorteia o mesmo tema real em português e em inglês', () => {
    drawMathEasy('pt-BR', 'Matemática');
    expect(topicHeading()).toHaveTextContent('Problema de Monty Hall');
    document.body.innerHTML = '';
    drawMathEasy('en', 'Mathematics');
    expect(topicHeading()).toHaveTextContent('Monty Hall problem');
  });

  it('troca o tema real de idioma durante a pesquisa sem afetar o cronômetro', () => {
    drawMathEasy('pt-BR', 'Matemática');
    act(() => vi.advanceTimersByTime(90_000));
    fireEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(topicHeading()).toHaveTextContent('Monty Hall problem');
    expect(screen.getByRole('list', { name: 'Topic classification' })).toHaveTextContent(/Sciences.*Mathematics.*Easy/);
    expect(screen.getByRole('timer')).toHaveTextContent(/13:30$/);
  });
});
