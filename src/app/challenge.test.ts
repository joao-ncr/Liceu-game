import { describe, expect, it } from 'vitest';
import { CATALOG } from '../content/catalog';
import { FIXTURE } from '../test/fixtures';
import { buildChallengeUrl, readChallengeTopic, withoutChallenge } from './challenge';
import { shareChallenge, type ShareCapabilities } from './share';

const always = () => true;

describe('readChallengeTopic', () => {
  it('aceita um id válido e existente no catálogo', () => {
    expect(readChallengeTopic('?desafio=BBB-002', FIXTURE.topics, always)?.title).toBe('Tema B2');
  });

  it.each([
    ['', 'sem parâmetro'],
    ['?desafio=', 'vazio'],
    ['?desafio=bbb-002', 'fora do padrão (minúsculas)'],
    ['?desafio=BBB-002%3Cscript%3E', 'com conteúdo extra'],
    ['?desafio=ZZZ-999', 'inexistente'],
    ['?tema=BBB-002', 'parâmetro com outro nome'],
  ])('ignora a entrada "%s" (%s)', (search) => {
    expect(readChallengeTopic(search, FIXTURE.topics, always)).toBeNull();
  });

  it('respeita a disponibilidade no idioma atual (nada de tema sem tradução)', () => {
    expect(readChallengeTopic('?desafio=BBB-002', FIXTURE.topics, () => false)).toBeNull();
  });

  it('reconhece todos os temas do catálogo real', () => {
    for (const topic of CATALOG.topics) {
      expect(readChallengeTopic(`?desafio=${topic.id}`, CATALOG.topics, always)?.id).toBe(topic.id);
    }
  });
});

describe('endereços do desafio', () => {
  it('leva só o id do tema, preservando o caminho publicado', () => {
    expect(buildChallengeUrl('https://exemplo.github.io/Liceu-game/?x=1#topo', 'MAT-003')).toBe(
      'https://exemplo.github.io/Liceu-game/?desafio=MAT-003',
    );
  });

  it('remove apenas o parâmetro do desafio', () => {
    expect(withoutChallenge('https://exemplo.github.io/Liceu-game/?desafio=MAT-003&x=1')).toBe(
      'https://exemplo.github.io/Liceu-game/?x=1',
    );
  });
});

describe('shareChallenge', () => {
  const message = { title: 'Desafio', text: 'Topa?', url: 'https://exemplo.org/?desafio=MAT-003' };
  const caps = (over: Partial<ShareCapabilities>): ShareCapabilities => ({
    share: null,
    clipboard: null,
    prefersNativeShare: false,
    ...over,
  });

  it('no computador copia texto e link', async () => {
    const writeText = async (text: string) => {
      copied = text;
    };
    let copied = '';
    expect(await shareChallenge(message, caps({ clipboard: { writeText } }))).toBe('copied');
    expect(copied).toBe('Topa? https://exemplo.org/?desafio=MAT-003');
  });

  it('com toque usa o menu nativo do sistema', async () => {
    const received: ShareData[] = [];
    const share = async (data: ShareData) => {
      received.push(data);
    };
    expect(await shareChallenge(message, caps({ share, prefersNativeShare: true }))).toBe('shared');
    expect(received).toEqual([message]);
  });

  it('fechar o menu nativo não é erro e não copia nada', async () => {
    const share = () => Promise.reject(new DOMException('fechou', 'AbortError'));
    let copied = false;
    const writeText = async () => {
      copied = true;
    };
    expect(await shareChallenge(message, caps({ share, clipboard: { writeText }, prefersNativeShare: true }))).toBe(
      'cancelled',
    );
    expect(copied).toBe(false);
  });

  it('cai para a alternativa seguinte quando uma falha e, sem nenhuma, pede cópia manual', async () => {
    const failingCopy = { writeText: () => Promise.reject(new Error('negado')) };
    const share = () => Promise.resolve();
    expect(await shareChallenge(message, caps({ clipboard: failingCopy, share }))).toBe('shared');
    expect(await shareChallenge(message, caps({ clipboard: failingCopy }))).toBe('manual');
    expect(await shareChallenge(message, caps({}))).toBe('manual');
  });
});
