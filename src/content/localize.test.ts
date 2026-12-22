import { describe, expect, it } from 'vitest';
import { FIXTURE, FIXTURE_EN } from '../test/fixtures';
import { createCatalogView } from './localize';

const topic = (id: string) => {
  const found = FIXTURE.topics.find((t) => t.id === id);
  if (!found) throw new Error(id);
  return found;
};

describe('createCatalogView', () => {
  it('em português usa o catálogo de origem e ignora traduções', () => {
    const view = createCatalogView(FIXTURE, { en: FIXTURE_EN }, 'pt-BR');
    expect(view.name('cat-a')).toEqual({ text: 'Categoria A', lang: 'pt-BR' });
    expect(view.topic(topic('AAA-001'))).toEqual({
      title: 'Tema A1',
      guidance: 'Investigue A1.',
      curiosity: 'Curiosidade A1.',
      source: { label: 'Fonte A1', url: 'https://example.org/a1' },
      lang: 'pt-BR',
    });
  });

  it('em inglês usa a tradução existente', () => {
    const view = createCatalogView(FIXTURE, { en: FIXTURE_EN }, 'en');
    expect(view.name('cat-a')).toEqual({ text: 'Category A', lang: 'en' });
    expect(view.name('sub-a1')).toEqual({ text: 'Sub A1 (en)', lang: 'en' });
    expect(view.topic(topic('AAA-001'))).toEqual({
      title: 'Topic A1',
      guidance: 'Investigate A1.',
      curiosity: 'Curiosity A1.',
      source: { label: 'Fonte A1', url: 'https://example.org/a1' },
      lang: 'en',
    });
  });

  it('cai para o português, marcado como tal, no que não tem tradução', () => {
    const view = createCatalogView(FIXTURE, { en: FIXTURE_EN }, 'en');
    expect(view.name('cat-b')).toEqual({ text: 'Categoria B', lang: 'pt-BR' });
    expect(view.topic(topic('BBB-001'))).toEqual({
      title: 'Tema B1',
      guidance: 'Investigue B1.',
      curiosity: 'Curiosidade B1.',
      lang: 'pt-BR',
    });
  });

  it('em português todo tema está disponível para sorteio', () => {
    const view = createCatalogView(FIXTURE, { en: FIXTURE_EN }, 'pt-BR');
    expect(FIXTURE.topics.every((t) => view.isAvailable(t))).toBe(true);
  });

  it('em inglês só temas traduzidos estão disponíveis para sorteio (sem fallback silencioso)', () => {
    const view = createCatalogView(FIXTURE, { en: FIXTURE_EN }, 'en');
    expect(FIXTURE.topics.filter((t) => view.isAvailable(t)).map((t) => t.id)).toEqual(['AAA-001']);
    expect(createCatalogView(FIXTURE, {}, 'en').isAvailable(topic('AAA-001'))).toBe(false);
  });

  it('cai para o português quando o idioma não tem arquivo de tradução', () => {
    const view = createCatalogView(FIXTURE, {}, 'en');
    expect(view.topic(topic('AAA-001')).lang).toBe('pt-BR');
    expect(view.name('cat-a').text).toBe('Categoria A');
  });

  it('não altera o tema: ids, classificação e dificuldade vêm sempre do catálogo', () => {
    const before = structuredClone(FIXTURE);
    createCatalogView(FIXTURE, { en: FIXTURE_EN }, 'en').topic(topic('AAA-001'));
    expect(FIXTURE).toEqual(before);
  });
});
