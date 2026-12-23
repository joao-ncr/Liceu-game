import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CATALOG } from '../content/catalog';
import { FIXTURE } from '../test/fixtures';
import { App } from './App';

/** Ilustração temática: modo certo em cada tela e nenhuma figura genérica sem ilustração própria. */

const T0 = Date.UTC(2026, 0, 1, 12, 0, 0);
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const art = () => document.querySelector('[data-theme-art]');

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});

afterEach(() => {
  vi.useRealTimers();
});

function startRealResearch() {
  render(<App catalog={CATALOG} random={() => 0} storage={null} />);
  click(/começar/i);
  fireEvent.click(screen.getByRole('radio', { name: /fácil/i }));
  click(/iniciar jogo/i);
  const title = screen.getByRole('heading', { level: 1 }).textContent;
  const topic = CATALOG.topics.find((t) => t.title === title);
  if (!topic) throw new Error('tema sorteado não encontrado');
  return topic;
}

describe('Ilustração temática nas telas', () => {
  it('pesquisa: ilustração da subcategoria do tema, com entrada curta e sem interação', () => {
    const topic = startRealResearch();
    expect(art()).toHaveAttribute('data-theme-art', topic.subcategoryId);
    expect(art()).toHaveClass('theme-art--intro');
  });

  it('modo plateia e apresentação: ilustração parada', () => {
    startRealResearch();
    click('Modo plateia');
    expect(art()).toHaveClass('theme-art--still');
    click('Sair do modo plateia');
    click('Encerrar pesquisa');
    click(/continuar/i);
    expect(art()).toHaveClass('theme-art--still');
  });

  it('curiosidade: ilustração viva e interativa', () => {
    startRealResearch();
    click('Encerrar pesquisa');
    click(/continuar/i);
    click('Encerrar apresentação');
    click('Concluir');
    expect(art()).toHaveClass('theme-art--live');
  });

  it('convite de desafio: ilustração viva do tema recebido', () => {
    render(<App catalog={CATALOG} storage={null} initialSearch="?desafio=ARQ-007" />);
    expect(art()).toHaveAttribute('data-theme-art', 'arquitetura');
    expect(art()).toHaveClass('theme-art--live');
  });

  it('sem ilustração própria, a tela mantém o símbolo de sempre', () => {
    render(<App catalog={FIXTURE} random={() => 0} storage={null} />);
    click(/começar/i);
    fireEvent.click(screen.getByRole('radio', { name: /fácil/i }));
    click(/iniciar jogo/i);
    expect(art()).toBeNull();
    expect(document.querySelector('.research--with-art')).toBeNull();
  });
});
