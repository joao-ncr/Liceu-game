import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FIXTURE, FIXTURE_EN } from '../test/fixtures';
import { App } from './App';
import { ShareChallenge } from './components/ShareChallenge';

/** Desafio por link: convite, aceite sem sorteio, recusa e envio a partir da tela final. */

const T0 = Date.UTC(2026, 0, 1, 12, 0, 0);
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const heading = (name: string) => screen.queryByRole('heading', { level: 1, name });

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Convite de desafio', () => {
  it('abre com o tema, a dificuldade e as durações, sem revelar o direcionamento', () => {
    render(<App catalog={FIXTURE} storage={null} initialSearch="?desafio=BBB-002" />);
    expect(heading('Você recebeu um desafio!')).toBeInTheDocument();
    expect(screen.getByText('Tema B2')).toBeInTheDocument();
    expect(screen.getByText('Difícil')).toBeInTheDocument();
    expect(screen.getByText('10 min de pesquisa e 4 min de apresentação')).toBeInTheDocument();
    expect(screen.queryByText('Investigue B2.')).not.toBeInTheDocument();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
  });

  it('aceitar inicia a pesquisa com o tema do desafio, sem sorteio, e com as durações dele', () => {
    // random sortearia o primeiro tema fácil; o desafio precisa ignorar o sorteio.
    render(<App catalog={FIXTURE} storage={null} random={() => 0} initialSearch="?desafio=BBB-002" />);
    click('Aceitar desafio');
    expect(heading('Tema B2')).toHaveFocus();
    expect(screen.getByText('Investigue B2.')).toBeInTheDocument();
    expect(screen.getByRole('timer')).toHaveTextContent('10:00');
  });

  it('depois do desafio, jogar novamente mantém a dificuldade e não repete o tema na sessão', () => {
    render(<App catalog={FIXTURE} storage={null} random={() => 0} initialSearch="?desafio=AAA-001" />);
    click('Aceitar desafio');
    click('Encerrar pesquisa');
    click(/continuar/i);
    click('Encerrar apresentação');
    click('Concluir');
    click('Continuar');
    click('Jogar novamente');
    expect(screen.getByRole('radio', { name: /fácil/i })).toBeChecked();
    click(/iniciar jogo/i);
    expect(heading('Tema A2')).toBeInTheDocument();
  });

  it('recusar leva à preparação normal, com sorteio', () => {
    render(<App catalog={FIXTURE} storage={null} initialSearch="?desafio=BBB-002" />);
    click('Prefiro sortear um tema');
    expect(heading('Escolha a dificuldade')).toBeInTheDocument();
  });

  it('link inválido ou inexistente abre a home normal, sem mensagem de erro', () => {
    render(<App catalog={FIXTURE} storage={null} initialSearch="?desafio=ZZZ-999" />);
    expect(screen.getByRole('button', { name: /começar/i })).toBeInTheDocument();
    expect(heading('Você recebeu um desafio!')).not.toBeInTheDocument();
  });

  it('em inglês, tema sem tradução não abre convite (mesma regra do sorteio)', () => {
    const storage = { getItem: () => 'en', setItem: () => {} };
    render(<App catalog={FIXTURE} translations={{ en: FIXTURE_EN }} storage={storage} initialSearch="?desafio=BBB-002" />);
    expect(screen.queryByRole('heading', { level: 1, name: 'You have been challenged!' })).not.toBeInTheDocument();
  });

  it('tira o parâmetro do endereço para que recarregar não reabra o convite', () => {
    window.history.replaceState(null, '', '/?desafio=BBB-002');
    render(<App catalog={FIXTURE} storage={null} />);
    expect(heading('Você recebeu um desafio!')).toBeInTheDocument();
    expect(window.location.search).toBe('');
  });
});

describe('Desafiar alguém (tela final)', () => {
  it('copia no computador uma mensagem com o tema, a duração e o link com só o id', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    render(
      <ShareChallenge
        topicId="BBB-002"
        topicTitle="Tema B2"
        researchSeconds={600}
        currentHref="https://exemplo.github.io/Liceu-game/"
        capabilities={{ share: null, clipboard: { writeText }, prefersNativeShare: false }}
      />,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Desafiar alguém' }));
    });
    expect(writeText).toHaveBeenCalledWith(
      'Pesquisei sobre “Tema B2” em 10 min no Liceu. Topa o desafio? https://exemplo.github.io/Liceu-game/?desafio=BBB-002',
    );
    expect(screen.getByRole('status')).toHaveTextContent('Link do desafio copiado.');
  });

  it('sem recursos do navegador, mostra o link para cópia manual', async () => {
    render(
      <ShareChallenge
        topicId="BBB-002"
        topicTitle="Tema B2"
        researchSeconds={600}
        currentHref="https://exemplo.github.io/Liceu-game/"
        capabilities={{ share: null, clipboard: null, prefersNativeShare: false }}
      />,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Desafiar alguém' }));
    });
    expect(screen.getByRole('textbox', { name: 'Copie o link do desafio:' })).toHaveValue(
      'https://exemplo.github.io/Liceu-game/?desafio=BBB-002',
    );
  });
});
