import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FIXTURE } from '../test/fixtures';
import { App } from './App';
import { NotesPanel, NOTES_MAX_LENGTH } from './components/NotesPanel';

/** Bloco de notas efêmero: só memória da partida, nunca armazenamento do navegador. */

const T0 = Date.UTC(2026, 0, 1, 12, 0, 0);
const RESEARCH_MS = 15 * 60_000;

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const notesField = () => screen.getByRole('textbox', { name: 'Suas notas para a apresentação' });
const notesPanel = () => notesField().closest('details');

function startResearch() {
  render(<App catalog={FIXTURE} random={() => 0} storage={null} />);
  click(/começar/i);
  fireEvent.click(screen.getByRole('radio', { name: /fácil/i }));
  click(/iniciar jogo/i);
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Notas na partida', () => {
  it('ficam abertas na pesquisa, com limite de tamanho e aviso de que não são salvas', () => {
    startResearch();
    expect(notesPanel()).toHaveAttribute('open');
    expect(notesField()).toHaveAttribute('maxLength', String(NOTES_MAX_LENGTH));
    expect(screen.getByText(/não são salvas/i)).toBeInTheDocument();
    // O título do tema continua recebendo o foco ao entrar na tela.
    expect(screen.getByRole('heading', { level: 1, name: 'Tema A1' })).toHaveFocus();
  });

  it('não alteram o cronômetro enquanto o jogador digita', () => {
    startResearch();
    advance(60_000);
    fireEvent.change(notesField(), { target: { value: 'Ideia 1' } });
    advance(RESEARCH_MS - 60_000);
    expect(screen.getByRole('heading', { level: 1, name: 'Pesquisa concluída!' })).toBeInTheDocument();
  });

  it('acompanham a apresentação, recolhidas por padrão, e podem ser editadas', () => {
    startResearch();
    fireEvent.change(notesField(), { target: { value: 'Começar pelo exemplo' } });
    click('Encerrar pesquisa');
    click(/continuar/i);
    expect(notesPanel()).not.toHaveAttribute('open');
    expect(notesField()).toHaveValue('Começar pelo exemplo');
    expect(screen.getByText('20 caracteres')).toBeInTheDocument();
  });

  it('somem ao jogar novamente ou voltar ao início e nunca vão para o armazenamento', () => {
    const storage = { getItem: vi.fn(() => null), setItem: vi.fn() };
    render(<App catalog={FIXTURE} random={() => 0} storage={storage} />);
    click(/começar/i);
    fireEvent.click(screen.getByRole('radio', { name: /fácil/i }));
    click(/iniciar jogo/i);
    fireEvent.change(notesField(), { target: { value: 'Rascunho' } });
    click('Encerrar pesquisa');
    click(/continuar/i);
    click('Encerrar apresentação');
    click('Concluir');
    click('Continuar');
    click('Jogar novamente');
    click(/iniciar jogo/i);
    expect(notesField()).toHaveValue('');
    expect(storage.setItem).not.toHaveBeenCalled();
  });
});

describe('NotesPanel', () => {
  it('copia as notas e anuncia o resultado', async () => {
    const clipboard = { writeText: vi.fn(() => Promise.resolve()) };
    render(<NotesPanel value="Tópico A" onChange={() => {}} defaultOpen clipboard={clipboard} />);
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copiar notas' }));
    });
    expect(clipboard.writeText).toHaveBeenCalledWith('Tópico A');
    expect(screen.getByRole('status')).toHaveTextContent('Notas copiadas.');
  });

  it('explica a falha ao copiar e esconde a cópia sem área de transferência', async () => {
    const clipboard = { writeText: vi.fn(() => Promise.reject(new Error('negado'))) };
    const { rerender } = render(<NotesPanel value="X" onChange={() => {}} defaultOpen clipboard={clipboard} />);
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copiar notas' }));
    });
    expect(screen.getByRole('status')).toHaveTextContent(/não foi possível copiar/i);
    rerender(<NotesPanel value="X" onChange={() => {}} defaultOpen clipboard={null} />);
    expect(screen.queryByRole('button', { name: 'Copiar notas' })).not.toBeInTheDocument();
  });

  it('não permite copiar notas vazias', () => {
    render(<NotesPanel value="  " onChange={() => {}} defaultOpen clipboard={{ writeText: vi.fn() }} />);
    expect(screen.getByRole('button', { name: 'Copiar notas' })).toBeDisabled();
  });
});
