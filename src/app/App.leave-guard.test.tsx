import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FIXTURE } from '../test/fixtures';
import { App } from './App';
import { useLeaveGuard } from './hooks/use-leave-guard';

/**
 * Aviso de saída. O diálogo em si é do navegador e não existe no jsdom; o que dá
 * para verificar é o contrato: durante pesquisa e apresentação, o evento
 * `beforeunload` é cancelado (o que faz o navegador pedir confirmação); fora
 * delas, não.
 */

const T0 = Date.UTC(2026, 0, 1, 12, 0, 0);

/** Dispara beforeunload como o navegador; devolve true se a página pediu confirmação. */
function asksToConfirmLeave(): boolean {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
}

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Aviso ao sair ou recarregar durante a partida', () => {
  it('fica ativo só na pesquisa e na apresentação, nunca nas transições e encerramentos', () => {
    render(<App catalog={FIXTURE} random={() => 0} />);
    expect(asksToConfirmLeave()).toBe(false); // início

    click(/começar/i);
    expect(asksToConfirmLeave()).toBe(false); // preparação

    fireEvent.click(screen.getByRole('radio', { name: /fácil/i }));
    click(/iniciar jogo/i);
    expect(asksToConfirmLeave()).toBe(true); // pesquisa

    click('Encerrar pesquisa');
    expect(asksToConfirmLeave()).toBe(false); // pesquisa concluída

    click('Continuar');
    expect(asksToConfirmLeave()).toBe(true); // apresentação

    click('Encerrar apresentação');
    expect(asksToConfirmLeave()).toBe(false); // apresentação encerrada

    click('Concluir');
    expect(asksToConfirmLeave()).toBe(false); // curiosidade

    click('Continuar');
    expect(asksToConfirmLeave()).toBe(false); // tela final

    click('Jogar novamente');
    expect(asksToConfirmLeave()).toBe(false); // de volta à preparação
  });

  it('desliga quando a etapa termina sozinha ao zerar o cronômetro', () => {
    render(<App catalog={FIXTURE} random={() => 0} />);
    click(/começar/i);
    fireEvent.click(screen.getByRole('radio', { name: /fácil/i }));
    click(/iniciar jogo/i);
    act(() => vi.advanceTimersByTime(15 * 60_000));
    expect(screen.getByRole('heading', { level: 1, name: 'Pesquisa concluída!' })).toBeInTheDocument();
    expect(asksToConfirmLeave()).toBe(false);
  });

  it('não interfere no cronômetro: o evento não pausa nem altera o tempo', () => {
    render(<App catalog={FIXTURE} random={() => 0} />);
    click(/começar/i);
    fireEvent.click(screen.getByRole('radio', { name: /fácil/i }));
    click(/iniciar jogo/i);
    act(() => vi.advanceTimersByTime(30_000));
    expect(asksToConfirmLeave()).toBe(true);
    act(() => vi.advanceTimersByTime(30_000));
    expect(screen.getByRole('timer')).toHaveTextContent(/14:00$/);
  });

  it('remove o listener ao desmontar', () => {
    const { rerender, unmount } = renderHook(({ active }) => useLeaveGuard(active), {
      initialProps: { active: true },
    });
    expect(asksToConfirmLeave()).toBe(true);
    rerender({ active: false });
    expect(asksToConfirmLeave()).toBe(false);
    rerender({ active: true });
    unmount();
    expect(asksToConfirmLeave()).toBe(false);
  });
});
