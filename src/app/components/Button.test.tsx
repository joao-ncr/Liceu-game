import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BrandHeader } from './BrandHeader';
import { Button } from './Button';

describe('Button', () => {
  it('é type="button" por padrão para não submeter formulários por acidente', () => {
    render(<Button>Começar</Button>);
    expect(screen.getByRole('button', { name: 'Começar' })).toHaveAttribute('type', 'button');
  });

  it('mantém ícones fora do nome acessível', () => {
    const { container } = render(<Button trailingIcon="arrow-right">Continuar</Button>);
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeInTheDocument();
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('BrandHeader', () => {
  it('exibe a marca como texto, sem link (evita abandonar a partida por acidente)', () => {
    render(<BrandHeader />);
    expect(screen.getByRole('banner')).toHaveTextContent('Liceu');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
