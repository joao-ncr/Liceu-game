import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CATALOG } from '../content/catalog';
import { FIXTURE } from '../test/fixtures';
import { App } from './App';

/**
 * Jornada após a pesquisa: transição, apresentação, curiosidade, encerramentos e reinício.
 * Relógio falso; Fácil = 15 min de pesquisa e 5 min de apresentação.
 */

const T0 = Date.UTC(2026, 0, 1, 12, 0, 0);
const PRESENTATION_MS = 5 * 60_000;

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const heading = (name: string) => screen.queryByRole('heading', { level: 1, name });
const timer = () => screen.getByRole('timer');

function setTabVisible(visible: boolean) {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => (visible ? 'visible' : 'hidden'),
  });
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

function reachResearchDone() {
  render(<App catalog={FIXTURE} random={() => 0} />);
  click(/começar/i);
  fireEvent.click(screen.getByRole('radio', { name: /fácil/i }));
  click(/iniciar jogo/i);
  click('Encerrar pesquisa');
}

function reachPresentation() {
  reachResearchDone();
  click(/continuar/i);
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});

afterEach(() => {
  vi.useRealTimers();
  Reflect.deleteProperty(document, 'visibilityState');
});

describe('Transição (pesquisa concluída)', () => {
  it('mostra a mensagem, a duração da apresentação e a ação de continuar', () => {
    reachResearchDone();
    expect(heading('Pesquisa concluída!')).toHaveFocus();
    expect(screen.getByText(/organizar suas ideias/i)).toBeInTheDocument();
    expect(screen.getByText(/duração da apresentação/i).parentElement).toHaveTextContent('5:00');
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
  });

  it('não consome tempo da apresentação enquanto o jogador não continua (D2)', () => {
    reachResearchDone();
    advance(3 * 60_000);
    click(/continuar/i);
    expect(heading('Apresente o que descobriu!')).toHaveFocus();
    expect(timer()).toHaveTextContent(/5:00$/);
  });

  it('duplo clique em continuar não reinicia nem duplica a apresentação', () => {
    reachResearchDone();
    const button = screen.getByRole('button', { name: /continuar/i });
    fireEvent.click(button);
    advance(10_000);
    fireEvent.click(button); // botão já desmontado: clique tardio sem efeito
    expect(timer()).toHaveTextContent(/4:50$/);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });
});

describe('Apresentação', () => {
  it('indica a etapa, lembra o tema e conta regressivamente a partir da duração', () => {
    reachPresentation();
    expect(heading('Apresente o que descobriu!')).toBeInTheDocument();
    expect(screen.getByText('Tema A1')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /pausar|pausa/i })).not.toBeInTheDocument();
    advance(61_000);
    expect(timer()).toHaveTextContent(/3:59$/);
    expect(document.title).toBe('3:59 · Apresentação · Liceu');
  });

  it('alerta o último minuto da apresentação', () => {
    reachPresentation();
    advance(PRESENTATION_MS - 60_000);
    expect(timer().closest('.stage-timer')).toHaveClass('stage-timer--final');
  });

  it('encerra automaticamente ao zerar e para de consultar o relógio', () => {
    reachPresentation();
    advance(PRESENTATION_MS - 250);
    expect(heading('Apresentação encerrada!')).not.toBeInTheDocument();
    advance(250);
    expect(heading('Apresentação encerrada!')).toHaveFocus();
    advance(1_000);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('continua contando com a aba oculta e encerra ao voltar se o prazo passou', () => {
    reachPresentation();
    setTabVisible(false);
    vi.setSystemTime(T0 + 2 * 60_000);
    setTabVisible(true);
    expect(timer()).toHaveTextContent(/3:00$/);

    setTabVisible(false);
    vi.setSystemTime(T0 + 30 * 60_000);
    setTabVisible(true);
    const done = heading('Apresentação encerrada!');
    expect(done).toBeInTheDocument();
    setTabVisible(false);
    setTabVisible(true);
    expect(heading('Apresentação encerrada!')).toBe(done);
  });

  it('permite encerrar antes do fim', () => {
    reachPresentation();
    click('Encerrar apresentação');
    expect(heading('Apresentação encerrada!')).toHaveFocus();
  });
});

describe('Curiosidade', () => {
  function reachCuriosity() {
    reachPresentation();
    click('Encerrar apresentação');
    click('Concluir');
  }

  it('concluir a apresentação leva à curiosidade do tema da partida, sem novo sorteio', () => {
    reachCuriosity();
    expect(heading('Você sabia?')).toHaveFocus();
    const main = within(screen.getByRole('main'));
    expect(main.getByText('Tema A1')).toBeInTheDocument();
    expect(main.getByText('Curiosidade A1.')).toBeInTheDocument();
    expect(main.queryByText(/Curiosidade (A2|B1|B2)/)).not.toBeInTheDocument();
  });

  it('mostra a fonte como link externo seguro, que abre em nova aba', () => {
    reachCuriosity();
    const link = screen.getByRole('link', { name: /Fonte A1/ });
    expect(link).toHaveAttribute('href', 'https://example.org/a1');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('sem fonte cadastrada, não mostra a linha de fonte', () => {
    render(<App catalog={FIXTURE} random={() => 0.99} />);
    click(/começar/i);
    fireEvent.click(screen.getByRole('radio', { name: /fácil/i }));
    click(/iniciar jogo/i);
    click('Encerrar pesquisa');
    click(/continuar/i);
    click('Encerrar apresentação');
    click('Concluir');
    // random 0,99 sorteia o último elegível fácil: B1, que não tem fonte.
    expect(screen.getByText('Curiosidade B1.')).toBeInTheDocument();
    expect(screen.queryByText('Fonte:')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('não é quiz nem pontua: oferece só continuar e não tem cronômetro', () => {
    reachCuriosity();
    expect(within(screen.getByRole('main')).getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Continuar',
    ]);
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByText(/pontos|pontuação|nota/i)).not.toBeInTheDocument();
  });

  it('permanece na curiosidade com o tempo passando e continuar leva à tela final', () => {
    reachCuriosity();
    advance(30 * 60_000);
    expect(heading('Você sabia?')).toBeInTheDocument();
    click('Continuar');
    expect(heading('Parabéns!')).toHaveFocus();
  });
});

describe('Encerramento', () => {
  function reachFinal() {
    reachPresentation();
    click('Encerrar apresentação');
    expect(screen.getByText('Você fez uma ótima exploração do tema.')).toBeInTheDocument();
    click('Concluir');
    click('Continuar');
  }

  it('a tela final parabeniza e oferece jogar novamente, voltar ao início e desafiar alguém', () => {
    reachFinal();
    expect(heading('Parabéns!')).toHaveFocus();
    expect(screen.getByText('Você concluiu sua partida no Liceu.')).toBeInTheDocument();
    expect(screen.getByText('Continuar aprendendo é sempre uma boa ideia.')).toBeInTheDocument();
    // Ações da tela: as duas aprovadas (D3) e o convite de desafio (aprovado depois pelo PO).
    // O cabeçalho traz apenas o seletor de idioma, global.
    expect(within(screen.getByRole('main')).getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Jogar novamente',
      'Voltar ao início',
      'Desafiar alguém',
    ]);
    expect(within(screen.getByRole('banner')).getAllByRole('button').map((button) => button.textContent)).toEqual([
      'PTPortuguês (Brasil)',
      'ENEnglish',
    ]);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByText(/pontos|pontuação|nota/i)).not.toBeInTheDocument();
  });

  it('jogar novamente volta à preparação com as escolhas mantidas e sorteia outro tema', () => {
    reachFinal();
    click('Jogar novamente');
    expect(heading('Escolha a dificuldade')).toHaveFocus();
    expect(screen.getByRole('radio', { name: /fácil/i })).toBeChecked();
    click(/iniciar jogo/i);
    expect(heading('Tema A2')).toBeInTheDocument();
    expect(timer()).toHaveTextContent(/15:00$/);
  });

  it('voltar ao início leva à home', () => {
    reachFinal();
    click('Voltar ao início');
    expect(heading('Liceu')).toHaveFocus();
  });
});

describe('Jornada completa', () => {
  it('percorre a partida inteira com o catálogo real e encerramentos automáticos', () => {
    render(<App random={() => 0.5} />);
    click(/começar/i);
    fireEvent.click(screen.getByRole('radio', { name: /médio/i }));
    click(/iniciar jogo/i);

    // Pesquisa: tema real de dificuldade média, 10 min, encerra sozinha.
    const topicTitle = screen.getByRole('heading', { level: 1 }).textContent ?? '';
    expect(CATALOG.topics.find((topic) => topic.title === topicTitle)?.difficulty).toBe('medium');
    expect(timer()).toHaveTextContent(/10:00$/);
    advance(10 * 60_000);

    // Transição sem tempo correndo; apresentação de 4 min encerra sozinha.
    expect(heading('Pesquisa concluída!')).toBeInTheDocument();
    click(/continuar/i);
    expect(timer()).toHaveTextContent(/4:00$/);
    expect(screen.getByText(topicTitle)).toBeInTheDocument();
    advance(4 * 60_000);

    expect(heading('Apresentação encerrada!')).toBeInTheDocument();
    click('Concluir');

    // Curiosidade do mesmo tema sorteado, com sua fonte.
    const drawn = CATALOG.topics.find((topic) => topic.title === topicTitle);
    expect(heading('Você sabia?')).toBeInTheDocument();
    expect(screen.getByText(drawn?.curiosity ?? '')).toBeInTheDocument();
    const label = drawn?.source?.label ?? '';
    const link = screen.getByRole('link', { name: (name) => name.startsWith(label) });
    expect(label).not.toBe('');
    expect(link).toHaveAttribute('href', drawn?.source?.url);
    click('Continuar');
    expect(heading('Parabéns!')).toBeInTheDocument();
    click('Voltar ao início');
    expect(heading('Liceu')).toBeInTheDocument();
    advance(60_000);
    expect(vi.getTimerCount()).toBe(0);
  });
});
