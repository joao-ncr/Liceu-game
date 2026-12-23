import { fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CATALOG } from '../../../../content/catalog';
import { hasThemeIllustration, ThemeIllustration } from './ThemeIllustration';

/** jsdom não faz layout: a área da ilustração é simulada para converter o ponteiro. */
function mockSvgBox(svg: SVGSVGElement) {
  vi.spyOn(svg, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    width: 320,
    height: 240,
    right: 320,
    bottom: 240,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
}

function renderArt(subcategoryId: string, mode: 'intro' | 'still' | 'live') {
  const utils = render(<ThemeIllustration subcategoryId={subcategoryId} mode={mode} />);
  const svg = utils.container.querySelector('svg');
  if (!svg) throw new Error('ilustração não renderizada');
  mockSvgBox(svg);
  return { ...utils, svg };
}

const labels = (container: HTMLElement) => [...container.querySelectorAll('text')].map((t) => t.textContent);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ThemeIllustration', () => {
  const subcategories = CATALOG.categories.flatMap((c) => c.subcategories.map((s) => s.id));

  it.each(subcategories)('existe ilustração própria para a subcategoria "%s"', (id) => {
    expect(hasThemeIllustration(id)).toBe(true);
    const { container } = render(<ThemeIllustration subcategoryId={id} mode="still" />);
    const art = container.querySelector(`[data-theme-art="${id}"]`);
    expect(art).toHaveAttribute('aria-hidden', 'true');
    expect(art).toHaveClass('theme-art--still');
  });

  it('não inventa figura para subcategoria sem ilustração', () => {
    expect(hasThemeIllustration('sub-a1')).toBe(false);
    const { container } = render(<ThemeIllustration subcategoryId="sub-a1" mode="live" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('no modo vivo reage ao ponteiro (Matemática: quadrados acendem em sequência)', () => {
    const { container, svg } = renderArt('matematica', 'live');
    expect(labels(container)).toHaveLength(7);
    fireEvent.pointerMove(svg, { clientX: 10, clientY: 100 });
    expect(labels(container)).toEqual(['1']);
    // 130 / 320 × 7 ≈ 2,8 → três quadrados acesos.
    fireEvent.pointerMove(svg, { clientX: 130, clientY: 100 });
    expect(labels(container)).toEqual(['1', '1', '2']);
    fireEvent.pointerLeave(svg);
    expect(labels(container)).toHaveLength(7);
  });

  it('parada ou na entrada, não reage ao ponteiro', () => {
    for (const mode of ['still', 'intro'] as const) {
      const { container, svg, unmount } = renderArt('matematica', mode);
      fireEvent.pointerMove(svg, { clientX: 10, clientY: 100 });
      expect(labels(container)).toHaveLength(7);
      unmount();
    }
  });

  it('Engenharia: mover a carga troca o esforço das diagonais', () => {
    const { container, svg } = renderArt('engenharia', 'live');
    const diagonal = () => container.querySelector('[data-member="r2"]');
    const topChord = () => container.querySelector('[data-member="t2"]');
    // Carga à direita da diagonal "/" do terceiro painel: ela fica comprimida.
    fireEvent.pointerMove(svg, { clientX: 300, clientY: 120 });
    expect(diagonal()).toHaveClass('ta-member--compression');
    // Carga à esquerda: a mesma diagonal passa a tracionada; o banzo superior não muda.
    fireEvent.pointerMove(svg, { clientX: 20, clientY: 120 });
    expect(diagonal()).toHaveClass('ta-member--tension');
    expect(topChord()).toHaveClass('ta-member--compression');
  });

  it('Computação e Política: um toque mostra outra rota ou outro resultado', () => {
    for (const id of ['computacao', 'politica']) {
      const { container, svg, unmount } = renderArt(id, 'live');
      const snapshot = () => container.innerHTML;
      const before = snapshot();
      fireEvent.pointerDown(svg);
      expect(snapshot()).not.toBe(before);
      unmount();
    }
  });

  it('Cinema: arrastar o ponteiro passa os quadros (um quadro em exibição por vez)', () => {
    const { container, svg } = renderArt('cinema', 'live');
    expect(container.querySelectorAll('.ta-frame').length).toBeGreaterThan(0);
    fireEvent.pointerMove(svg, { clientX: 5, clientY: 100 });
    expect(container.querySelectorAll('.ta-frame')).toHaveLength(0);
    expect(container.querySelectorAll('.ta-frame-mark')).toHaveLength(1);
  });

  it('Química: o ponteiro muda o pH e a cor do indicador', () => {
    const { container, svg } = renderArt('quimica', 'live');
    const indicator = () => container.querySelector('[data-indicator]')?.getAttribute('data-indicator');
    expect(indicator()).toBe('neutral');
    fireEvent.pointerMove(svg, { clientX: 20, clientY: 120 });
    expect(indicator()).toBe('acid');
    fireEvent.pointerMove(svg, { clientX: 300, clientY: 120 });
    expect(indicator()).toBe('base');
    fireEvent.pointerLeave(svg);
    expect(indicator()).toBe('neutral');
  });

  it('Biologia: mover o ponteiro gira a dupla hélice', () => {
    const { container, svg } = renderArt('biologia', 'live');
    const strand = () => container.querySelector('[data-strand="a"]')?.getAttribute('d');
    const before = strand();
    fireEvent.pointerMove(svg, { clientX: 250, clientY: 120 });
    const turned = strand();
    expect(turned).not.toBe(before);
    fireEvent.pointerMove(svg, { clientX: 60, clientY: 120 });
    expect(strand()).not.toBe(turned);
  });

  it('Inteligência Artificial: a entrada escolhida pelo ponteiro decide a saída que acende', () => {
    const { container, svg } = renderArt('inteligencia-artificial', 'live');
    const winner = () => container.querySelector('[data-winner="true"]')?.getAttribute('data-output');
    expect(winner()).toBe('0');
    fireEvent.pointerMove(svg, { clientX: 100, clientY: 170 });
    expect(winner()).toBe('1');
    fireEvent.pointerMove(svg, { clientX: 100, clientY: 70 });
    expect(winner()).toBe('0');
  });

  it('Engenharia da Computação: cada toque avança a tabela-verdade do meio-somador', () => {
    const { container, svg } = renderArt('engenharia-da-computacao', 'live');
    const bit = (selector: string) => container.querySelector(selector)?.getAttribute('data-on');
    const state = () => [bit('[data-input="a"]'), bit('[data-input="b"]'), bit('[data-lamp="sum"]'), bit('[data-lamp="carry"]')];
    expect(state()).toEqual(['0', '1', '1', '0']);
    fireEvent.pointerDown(svg);
    expect(state()).toEqual(['1', '0', '1', '0']);
    fireEvent.pointerDown(svg);
    expect(state()).toEqual(['1', '1', '0', '1']);
    fireEvent.pointerDown(svg);
    expect(state()).toEqual(['0', '0', '0', '0']);
  });

  it('Cortes e Dinastias: o ponteiro acende a linhagem do descendente até o tronco', () => {
    const { container, svg } = renderArt('cortes-e-dinastias', 'live');
    const kin = () =>
      [...container.querySelectorAll('[data-kin="true"]')].map((node) => node.getAttribute('data-member')).sort();
    expect(kin()).toEqual(['c2', 'g4', 'root']);
    fireEvent.pointerMove(svg, { clientX: 60, clientY: 190 });
    expect(kin()).toEqual(['c0', 'g0', 'root']);
    fireEvent.pointerMove(svg, { clientX: 160, clientY: 128 });
    expect(kin()).toEqual(['c1', 'root']);
  });

  it('Moda: o ponteiro passa o manequim pelas silhuetas das épocas', () => {
    const { container, svg } = renderArt('moda', 'live');
    const dress = () => container.querySelector('[data-era]');
    expect(dress()).toHaveAttribute('data-era', '0');
    const crinoline = dress()?.getAttribute('d');
    fireEvent.pointerMove(svg, { clientX: 300, clientY: 120 });
    expect(dress()).toHaveAttribute('data-era', '3');
    expect(dress()?.getAttribute('d')).not.toBe(crinoline);
    fireEvent.pointerMove(svg, { clientX: 120, clientY: 120 });
    expect(dress()).toHaveAttribute('data-era', '1');
  });

  it('Brasil: o ponteiro percorre o salto da jubarte (mais alta no meio)', () => {
    const { container, svg } = renderArt('brasil', 'live');
    const lift = () => Number(container.querySelector('[data-lift]')?.getAttribute('data-lift'));
    fireEvent.pointerMove(svg, { clientX: 40, clientY: 120 });
    expect(lift()).toBe(0);
    fireEvent.pointerMove(svg, { clientX: 160, clientY: 120 });
    expect(lift()).toBe(74);
    fireEvent.pointerMove(svg, { clientX: 280, clientY: 120 });
    expect(lift()).toBe(0);
  });

  it('todas renderizam nos três modos sem erro', () => {
    for (const id of subcategories) {
      for (const mode of ['intro', 'still', 'live'] as const) {
        const { unmount } = render(<ThemeIllustration subcategoryId={id} mode={mode} />);
        unmount();
      }
    }
  });
});
