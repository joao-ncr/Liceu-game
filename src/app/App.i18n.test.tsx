import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FIXTURE } from '../test/fixtures';
import { App } from './App';
import { LOCALE_STORAGE_KEY, type PreferenceStorage } from './i18n/preference';

/** Idiomas da interface: troca, atributo lang, preferência salva e partida em andamento. */

const T0 = Date.UTC(2026, 0, 1, 12, 0, 0);

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const heading = (name: string) => screen.getByRole('heading', { level: 1, name });
const languageOption = (name: 'Português (Brasil)' | 'English') =>
  within(screen.getByRole('group', { name: /idioma|language/i })).getByRole('button', { name });

function renderApp(storage?: PreferenceStorage | null) {
  return render(<App catalog={FIXTURE} random={() => 0} storage={storage} />);
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Seleção de idioma', () => {
  it('começa em português, com o documento marcado como pt-BR', () => {
    renderApp();
    expect(screen.getByText('Pesquise. Aprenda. Apresente.')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('pt-BR');
    expect(languageOption('Português (Brasil)')).toHaveAttribute('aria-pressed', 'true');
    expect(languageOption('English')).toHaveAttribute('aria-pressed', 'false');
  });

  it('é um grupo acessível de botões com o nome de cada idioma no próprio idioma', () => {
    renderApp();
    expect(languageOption('English')).toHaveAttribute('lang', 'en');
    expect(languageOption('Português (Brasil)')).toHaveAttribute('lang', 'pt-BR');
    expect(screen.getByRole('group', { name: 'Idioma' })).toBeInTheDocument();
  });

  it('troca a interface e o atributo lang para inglês e volta para português', () => {
    renderApp();
    fireEvent.click(languageOption('English'));
    expect(screen.getByText('Research. Learn. Present.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
    expect(languageOption('English')).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(languageOption('Português (Brasil)'));
    expect(screen.getByText('Pesquise. Aprenda. Apresente.')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('pt-BR');
  });

  it('traduz preparação e regras', () => {
    renderApp();
    fireEvent.click(languageOption('English'));
    click('Start');
    expect(heading('Choose the difficulty')).toHaveFocus();
    expect(screen.getByRole('radio', { name: /easy/i })).toBeInTheDocument();
    expect(screen.getByText('Choose a difficulty to start.')).toBeInTheDocument();
    expect(screen.getByText('All categories')).toBeInTheDocument();

    click('Rules');
    const dialog = screen.getByRole('dialog', { name: 'How to play' });
    expect(within(dialog).getByRole('rowheader', { name: 'Hard' })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Close rules' })).toHaveFocus();
  });
});

describe('Preferência de idioma', () => {
  it('é salva ao trocar e restaurada na próxima visita', () => {
    const first = renderApp();
    fireEvent.click(languageOption('English'));
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('en');
    first.unmount();

    renderApp();
    expect(screen.getByText('Research. Learn. Present.')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
  });

  it('ignora valor salvo inválido e usa português', () => {
    localStorage.setItem(LOCALE_STORAGE_KEY, 'klingon');
    renderApp();
    expect(screen.getByText('Pesquise. Aprenda. Apresente.')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('pt-BR');
  });

  it('funciona na sessão mesmo quando o armazenamento recusa leitura e escrita', () => {
    const blocked: PreferenceStorage = {
      getItem: () => {
        throw new DOMException('bloqueado', 'SecurityError');
      },
      setItem: () => {
        throw new DOMException('bloqueado', 'SecurityError');
      },
    };
    renderApp(blocked);
    expect(screen.getByText('Pesquise. Aprenda. Apresente.')).toBeInTheDocument();
    fireEvent.click(languageOption('English'));
    expect(screen.getByText('Research. Learn. Present.')).toBeInTheDocument();
  });

  it('não persiste nada quando a persistência está desativada', () => {
    renderApp(null);
    fireEvent.click(languageOption('English'));
    expect(localStorage.length).toBe(0);
  });
});

describe('Troca de idioma durante a partida', () => {
  function startResearch() {
    renderApp();
    click(/começar/i);
    fireEvent.click(screen.getByRole('radio', { name: /fácil/i }));
    click(/iniciar jogo/i);
  }

  it('mantém tema, cronômetro e transições da pesquisa', () => {
    startResearch();
    advance(60_000);
    expect(screen.getByRole('timer')).toHaveTextContent(/14:00$/);

    fireEvent.click(languageOption('English'));
    expect(heading('Tema A1')).toBeInTheDocument();
    expect(screen.getByRole('timer')).toHaveTextContent(/^Time left for research: 14:00$/);
    expect(document.title).toBe('14:00 · Research · Liceu');
    expect(screen.getByRole('button', { name: 'End research' })).toBeInTheDocument();

    advance(30_000);
    expect(screen.getByRole('timer')).toHaveTextContent(/13:30$/);
    advance(13.5 * 60_000);
    expect(heading('Research complete!')).toHaveFocus();
  });

  it('não reinicia nem pausa a apresentação', () => {
    startResearch();
    click('Encerrar pesquisa');
    click('Continuar');
    advance(2 * 60_000);
    fireEvent.click(languageOption('English'));
    expect(heading('Present what you discovered!')).toBeInTheDocument();
    expect(screen.getByRole('timer')).toHaveTextContent(/3:00$/);
    advance(3 * 60_000);
    expect(heading('Presentation finished!')).toHaveFocus();
    click('Finish');
    expect(heading('Did you know?')).toHaveFocus();
    click('Continue');
    expect(screen.getByRole('button', { name: 'Play again' })).toBeInTheDocument();
  });
});
