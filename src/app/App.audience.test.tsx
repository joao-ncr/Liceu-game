import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FIXTURE } from '../test/fixtures';
import { App } from './App';

/**
 * Modo plateia: visão opcional da pesquisa e da apresentação. Só muda a apresentação
 * visual; cronômetro, alerta e transições continuam os mesmos.
 */

const T0 = Date.UTC(2026, 0, 1, 12, 0, 0);
const RESEARCH_MS = 15 * 60_000;
const PRESENTATION_MS = 5 * 60_000;

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const heading = (name: string) => screen.queryByRole('heading', { level: 1, name });

function startResearch() {
  render(<App catalog={FIXTURE} random={() => 0} storage={null} />);
  click(/começar/i);
  fireEvent.click(screen.getByRole('radio', { name: /fácil/i }));
  click(/iniciar jogo/i);
}

function reachPresentation() {
  startResearch();
  click('Encerrar pesquisa');
  click(/continuar/i);
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(HTMLElement.prototype, 'requestFullscreen');
  Reflect.deleteProperty(document, 'exitFullscreen');
  Reflect.deleteProperty(document, 'fullscreenElement');
  Reflect.deleteProperty(navigator, 'wakeLock');
});

describe('Modo plateia na pesquisa', () => {
  it('é opcional: a tela padrão continua sendo a normal', () => {
    startResearch();
    expect(screen.getByRole('button', { name: 'Modo plateia' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sair do modo plateia' })).not.toBeInTheDocument();
  });

  it('mostra tema, direcionamento e cronômetro, sem notas nem botão de encerrar', () => {
    startResearch();
    click('Modo plateia');
    expect(heading('Tema A1')).toHaveFocus();
    expect(screen.getByText('Pesquisa em andamento')).toBeInTheDocument();
    expect(screen.getByText('Investigue A1.')).toBeInTheDocument();
    expect(screen.getByRole('timer')).toHaveTextContent('15:00');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Encerrar pesquisa' })).not.toBeInTheDocument();
  });

  it('não altera o cronômetro e preserva as notas ao entrar e sair', () => {
    startResearch();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Minha nota' } });
    advance(60_000);
    click('Modo plateia');
    advance(60_000);
    expect(screen.getByRole('timer')).toHaveTextContent('13:00');
    click('Sair do modo plateia');
    expect(screen.getByRole('timer')).toHaveTextContent('13:00');
    expect(screen.getByRole('textbox')).toHaveValue('Minha nota');
    expect(screen.getByRole('button', { name: 'Modo plateia' })).toHaveFocus();
  });

  it('sai com Esc', () => {
    startResearch();
    click('Modo plateia');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(heading('Tema A1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Modo plateia' })).toHaveFocus();
  });

  it('avança sozinho ao zerar, como na tela normal', () => {
    startResearch();
    click('Modo plateia');
    advance(RESEARCH_MS);
    expect(heading('Pesquisa concluída!')).toBeInTheDocument();
  });
});

describe('Modo plateia na apresentação', () => {
  it('mostra só o tema (sem direcionamento) e avança ao zerar', () => {
    reachPresentation();
    click('Modo plateia');
    expect(heading('Tema A1')).toHaveFocus();
    expect(screen.getByText('Apresentação em andamento')).toBeInTheDocument();
    expect(screen.queryByText('Investigue A1.')).not.toBeInTheDocument();
    advance(PRESENTATION_MS);
    expect(heading('Apresentação encerrada!')).toBeInTheDocument();
  });

  it('mantém o alerta visual do último minuto', () => {
    reachPresentation();
    click('Modo plateia');
    advance(PRESENTATION_MS - 30_000);
    expect(screen.getByText('Resta menos de um minuto.')).toBeInTheDocument();
  });
});

describe('Recursos do navegador (melhor esforço)', () => {
  it('pede tela cheia e tela acesa ao entrar e libera ambos ao sair', async () => {
    let fullscreenElement: Element | null = null;
    const requestFullscreen = vi.fn(() => {
      fullscreenElement = document.body;
      return Promise.resolve();
    });
    const exitFullscreen = vi.fn(() => {
      fullscreenElement = null;
      return Promise.resolve();
    });
    const release = vi.fn(() => Promise.resolve());
    const request = vi.fn(() => Promise.resolve({ release }));
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', { configurable: true, value: requestFullscreen });
    Object.defineProperty(document, 'exitFullscreen', { configurable: true, value: exitFullscreen });
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => fullscreenElement });
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request } });

    startResearch();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Modo plateia' }));
    });
    expect(requestFullscreen).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith('screen');

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Sair do modo plateia' }));
    });
    expect(exitFullscreen).toHaveBeenCalledTimes(1);
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('funciona sem tela cheia nem trava de tela (navegadores sem suporte)', () => {
    startResearch();
    expect(() => click('Modo plateia')).not.toThrow();
    expect(heading('Tema A1')).toBeInTheDocument();
  });
});
