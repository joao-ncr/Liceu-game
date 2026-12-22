import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CATALOG, TRANSLATIONS } from '../content/catalog';
import { DIFFICULTIES } from '../core/difficulty';
import { App } from './App';
import { LOCALE_STORAGE_KEY } from './i18n/preference';

/**
 * Regressão: "às vezes, ao iniciar uma partida, o inglês não funciona". Causa: o
 * sorteio podia cair em tema sem tradução, exibido em português. Aqui o catálogo
 * real é percorrido inteiro em inglês (random = 0 sorteia o primeiro elegível e o
 * histórico impede repetição), partida após partida, verificando cada tela, até a
 * curiosidade, que precisa ser a do tema sorteado.
 */

// Percorre dezenas de partidas completas; o limite padrão de 5 s não basta.
const FULL_CATALOG_TIMEOUT_MS = 60_000;

const english = TRANSLATIONS.en;
if (!english) throw new Error('tradução en ausente');
const curiosityByTitle = new Map(Object.values(english.topics).map((t) => [t.title, t.curiosity]));

const T0 = Date.UTC(2026, 0, 1, 12, 0, 0);
const DIFFICULTY_NAME = { easy: 'Easy', medium: 'Medium', hard: 'Hard' } as const;

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const topicHeading = () => screen.getByRole('heading', { level: 1 });

function expectEnglishScreen() {
  expect(document.documentElement.lang).toBe('en');
  expect(screen.queryByText(/not been translated/i)).not.toBeInTheDocument();
  // Nenhum trecho marcado como português dentro da tela (fallback).
  expect(document.querySelector('main [lang="pt-BR"]')).toBeNull();
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Inglês em todas as partidas com o catálogo real', () => {
  it.each(DIFFICULTIES)('todos os temas %s aparecem em inglês, rodada após rodada', (difficulty) => {
    localStorage.setItem(LOCALE_STORAGE_KEY, 'en');
    render(<App catalog={CATALOG} translations={TRANSLATIONS} random={() => 0} />);
    click('Start');
    fireEvent.click(screen.getByRole('radio', { name: new RegExp(DIFFICULTY_NAME[difficulty], 'i') }));

    const rounds = CATALOG.topics.filter((t) => t.difficulty === difficulty).length;
    const seen = new Set<string>();
    for (let round = 0; round < rounds; round += 1) {
      click('Start game');
      expectEnglishScreen();
      const title = topicHeading().textContent ?? '';
      seen.add(title);

      click('End research');
      click('Continue');
      expectEnglishScreen();
      click('End presentation');
      click('Finish');
      expect(screen.getByRole('heading', { level: 1, name: 'Did you know?' })).toBeInTheDocument();
      const curiosity = curiosityByTitle.get(title);
      expect(curiosity, title).toBeDefined();
      expect(screen.getByText(curiosity ?? '')).toBeInTheDocument();
      expectEnglishScreen();
      click('Continue');
      expectEnglishScreen();
      click('Play again');
    }
    expect(seen.size).toBe(rounds);
  }, FULL_CATALOG_TIMEOUT_MS);
});
