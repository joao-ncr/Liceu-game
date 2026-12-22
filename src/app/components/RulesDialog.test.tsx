import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RulesDialog } from './RulesDialog';

describe('RulesDialog', () => {
  it('é um diálogo modal nomeado, com foco inicial no botão de fechar', () => {
    render(<RulesDialog onClose={() => {}} />);
    const dialog = screen.getByRole('dialog', { name: 'Como jogar' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'Fechar regras' })).toHaveFocus();
  });

  it('fecha com Esc e com o botão de fechar', () => {
    const onClose = vi.fn();
    render(<RulesDialog onClose={onClose} />);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Fechar regras' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('mantém o foco preso no painel ao navegar com Tab', () => {
    render(<RulesDialog onClose={() => {}} />);
    const close = screen.getByRole('button', { name: 'Fechar regras' });
    // Único elemento focável: o painel cancela a saída do foco (fireEvent retorna false
    // quando preventDefault foi chamado) e o mantém no botão, nos dois sentidos.
    expect(fireEvent.keyDown(close, { key: 'Tab' })).toBe(false);
    expect(fireEvent.keyDown(close, { key: 'Tab', shiftKey: true })).toBe(false);
    expect(close).toHaveFocus();
  });
});
