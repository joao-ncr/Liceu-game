import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FIXTURE } from '../test/fixtures';
import { App } from './App';

/**
 * Pesquisa cronometrada com relógio falso (vi.useFakeTimers também controla Date).
 * Fixture: o primeiro tema fácil é "Tema A1"; Fácil = 15 min de pesquisa.
 */

const T0 = Date.UTC(2026, 0, 1, 12, 0, 0);
const RESEARCH_MS = 15 * 60_000;

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const timer = () => screen.getByRole('timer');
const doneHeading = () => screen.queryByRole('heading', { level: 1, name: 'Pesquisa concluída!' });

/**
 * O intervalo do cronômetro foi desligado. Avançamos 1 s antes de contar: isso
 * esvazia o trabalho que o próprio React agenda, enquanto um setInterval vazado
 * continuaria registrado (e seria contado).
 */
function expectNoTicking() {
  advance(1_000);
  expect(vi.getTimerCount()).toBe(0);
}

/** Simula alternar abas: o navegador muda visibilityState e dispara visibilitychange. */
function setTabVisible(visible: boolean) {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => (visible ? 'visible' : 'hidden'),
  });
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

function startResearch() {
  render(<App catalog={FIXTURE} random={() => 0} />);
  fireEvent.click(screen.getByRole('button', { name: /começar/i }));
  fireEvent.click(screen.getByRole('radio', { name: /fácil/i }));
  fireEvent.click(screen.getByRole('button', { name: /iniciar jogo/i }));
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});

afterEach(() => {
  vi.useRealTimers();
  // Remove o getter de teste e volta ao valor nativo do jsdom.
  Reflect.deleteProperty(document, 'visibilityState');
});

describe('Tela de pesquisa', () => {
  it('apresenta o tema como protagonista, com foco no título e sem opção de pausa', () => {
    startResearch();
    expect(screen.getByRole('heading', { level: 1, name: 'Tema A1' })).toHaveFocus();
    expect(screen.getByText('Investigue A1.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /pausar|pausa/i })).not.toBeInTheDocument();
  });
});

describe('Cronômetro da pesquisa', () => {
  it('inicia com a duração da dificuldade e conta regressivamente', () => {
    startResearch();
    expect(timer()).toHaveTextContent(/15:00$/);
    advance(1_000);
    expect(timer()).toHaveTextContent(/14:59$/);
    advance(59_000);
    expect(timer()).toHaveTextContent(/14:00$/);
  });

  it('mostra o tempo restante no título da aba enquanto a pesquisa dura', () => {
    startResearch();
    advance(30_000);
    expect(document.title).toBe('14:30 · Pesquisa · Liceu');
    fireEvent.click(screen.getByRole('button', { name: 'Encerrar pesquisa' }));
    expect(document.title).not.toContain('Pesquisa');
  });

  it('calcula pelo relógio real, não pela quantidade de atualizações (sem deriva)', () => {
    startResearch();
    // Um travamento de 3 s em que nenhum intervalo rodou: o próximo tick reflete os 3,25 s reais.
    vi.setSystemTime(T0 + 3_000);
    advance(250);
    expect(timer()).toHaveTextContent(/14:57$/);
  });

  it('reflete o tempo restante na barra de progresso', () => {
    startResearch();
    advance(RESEARCH_MS / 4);
    const bar = document.querySelector<HTMLElement>('.stage-timer__bar');
    expect(bar?.style.transform).toBe('scaleX(0.75)');
  });

  it('sinaliza o último minuto visualmente e anuncia uma única vez', () => {
    startResearch();
    const widget = timer().closest('.stage-timer');
    const liveRegion = widget?.querySelector('[aria-live="polite"]');
    if (!widget || !liveRegion) throw new Error('cronômetro sem região viva');

    advance(RESEARCH_MS - 61_000);
    expect(widget).not.toHaveClass('stage-timer--final');
    expect(liveRegion).toHaveTextContent('');

    const observer = new MutationObserver(() => {});
    observer.observe(liveRegion, { childList: true, characterData: true, subtree: true });
    advance(1_000);
    expect(widget).toHaveClass('stage-timer--final');
    expect(liveRegion).toHaveTextContent('Resta menos de um minuto.');
    expect(observer.takeRecords().length).toBeGreaterThan(0);

    advance(45_000);
    expect(liveRegion).toHaveTextContent('Resta menos de um minuto.');
    expect(observer.takeRecords()).toHaveLength(0);
    observer.disconnect();
  });
});

describe('Encerramento da pesquisa', () => {
  it('avança automaticamente para a tela seguinte ao zerar e para de consultar o relógio', () => {
    startResearch();
    advance(RESEARCH_MS - 250);
    expect(timer()).toHaveTextContent(/0:01$/);
    expect(doneHeading()).not.toBeInTheDocument();

    advance(250);
    expect(doneHeading()).toHaveFocus();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
    expectNoTicking();
  });

  it('permite encerrar antes do fim (sem pausa) e não reage ao prazo depois disso', () => {
    startResearch();
    advance(120_000);
    fireEvent.click(screen.getByRole('button', { name: 'Encerrar pesquisa' }));
    const heading = doneHeading();
    expect(heading).toHaveFocus();
    expectNoTicking();

    advance(RESEARCH_MS);
    expect(doneHeading()).toBe(heading);
  });

  it('transiciona exatamente uma vez, mesmo com tick e retorno de aba no mesmo instante', () => {
    startResearch();
    setTabVisible(false);
    vi.setSystemTime(T0 + RESEARCH_MS + 10_000);
    setTabVisible(true);
    const heading = doneHeading();
    expect(heading).toBeInTheDocument();

    // Eventos tardios: novos retornos à aba e intervalos atrasados não remontam a tela.
    setTabVisible(false);
    setTabVisible(true);
    advance(5_000);
    expect(doneHeading()).toBe(heading);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('volta ao início a partir da tela de pesquisa concluída', () => {
    startResearch();
    fireEvent.click(screen.getByRole('button', { name: 'Encerrar pesquisa' }));
    fireEvent.click(screen.getByRole('button', { name: 'Voltar ao início' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Liceu' })).toHaveFocus();
  });
});

describe('Alternância de abas', () => {
  it('continua contando com a aba oculta e atualiza assim que ela volta a ficar visível', () => {
    startResearch();
    setTabVisible(false);
    // Aba oculta: o navegador estrangula os intervalos; o relógio real avança mesmo assim.
    vi.setSystemTime(T0 + 5 * 60_000);
    expect(timer()).toHaveTextContent(/15:00$/);

    setTabVisible(true);
    expect(timer()).toHaveTextContent(/10:00$/);
  });

  it('encerra a pesquisa ao voltar à aba se o prazo passou enquanto estava oculta', () => {
    startResearch();
    setTabVisible(false);
    vi.setSystemTime(T0 + 20 * 60_000);
    expect(doneHeading()).not.toBeInTheDocument();

    setTabVisible(true);
    expect(doneHeading()).toBeInTheDocument();
  });

  it('ignora o evento quando a aba fica oculta (não há o que redesenhar)', () => {
    startResearch();
    vi.setSystemTime(T0 + 60_000);
    setTabVisible(false);
    expect(timer()).toHaveTextContent(/15:00$/);
  });
});
