import { describe, expect, it } from 'vitest';
import {
  breach,
  eraAt,
  forwardPass,
  halfAdder,
  helix,
  hemicycleSeats,
  indicatorState,
  inputsAt,
  largestRemainder,
  lineage,
  marketEquilibrium,
  nearestPoint,
  phAt,
  shadowX,
  silhouetteAt,
  SILHOUETTES,
  trussMembers,
  type TrussLayout,
} from './geometry';

const LAYOUT: TrussLayout = { left: 0, right: 600, bottom: 100, top: 0, panels: 6 };
const force = (loadX: number, id: string) => trussMembers(LAYOUT, loadX).find((m) => m.id === id)?.force;

describe('trussMembers (treliça Warren biapoiada)', () => {
  it('tem banzo superior sempre comprimido e inferior sempre tracionado', () => {
    for (const loadX of [50, 300, 550]) {
      const members = trussMembers(LAYOUT, loadX);
      expect(members.filter((m) => m.id.startsWith('t')).every((m) => m.force === 'compression')).toBe(true);
      expect(members.filter((m) => m.id.startsWith('b')).every((m) => m.force === 'tension')).toBe(true);
    }
  });

  it('inverte o esforço das diagonais quando a carga passa por elas', () => {
    // Diagonal "/" do primeiro painel (centro em x = 25): à esquerda da carga, comprimida.
    expect(force(300, 'r0')).toBe('compression');
    expect(force(300, 'f0')).toBe('tension');
    // Diagonal "/" do último painel (centro em x = 525): à direita da carga, tracionada.
    expect(force(300, 'r5')).toBe('tension');
    expect(force(300, 'f5')).toBe('compression');
    // Com a carga no extremo direito, todas as diagonais ficam à esquerda dela.
    expect(force(599, 'r5')).toBe('compression');
  });

  it('é simétrica: carga no meio dá esforços espelhados', () => {
    expect(force(300, 'r0')).toBe(force(300, 'f5'));
    expect(force(300, 'f0')).toBe(force(300, 'r5'));
  });

  it('gera 6 barras inferiores, 5 superiores e 12 diagonais', () => {
    const members = trussMembers(LAYOUT, 300);
    expect(members).toHaveLength(6 + 5 + 12);
  });
});

describe('marketEquilibrium', () => {
  it.each([4.5, 7.5, 9.5])('iguala oferta e demanda (intercepto %s)', (intercept) => {
    const { quantity, price } = marketEquilibrium(intercept);
    expect(price).toBeCloseTo(1 + 0.8 * quantity);
    expect(price).toBeCloseTo(intercept - 0.8 * quantity);
  });

  it('mais demanda eleva preço e quantidade de equilíbrio', () => {
    const low = marketEquilibrium(5);
    const high = marketEquilibrium(9);
    expect(high.price).toBeGreaterThan(low.price);
    expect(high.quantity).toBeGreaterThan(low.quantity);
  });
});

describe('largestRemainder (maiores restos)', () => {
  it('distribui exatamente o total de cadeiras', () => {
    for (const shares of [[46, 32, 22], [34, 33, 33], [58, 25, 17], [1, 1, 1]]) {
      expect(largestRemainder(48, shares).reduce((a, b) => a + b, 0)).toBe(48);
    }
  });

  it('dá as sobras aos maiores restos', () => {
    // Cotas: 22,08 · 15,36 · 10,56 → inteiros 22, 15, 10 e uma sobra para o maior resto (0,56).
    expect(largestRemainder(48, [46, 32, 22])).toEqual([22, 15, 11]);
  });

  it('lida com entradas vazias sem inventar cadeiras', () => {
    expect(largestRemainder(0, [1, 2])).toEqual([0, 0]);
    expect(largestRemainder(10, [0, 0])).toEqual([0, 0]);
  });
});

describe('hemicycleSeats', () => {
  it('cria todas as cadeiras ordenadas da esquerda para a direita', () => {
    const seats = hemicycleSeats({ x: 0, y: 0 }, [
      { radius: 10, seats: 3 },
      { radius: 20, seats: 5 },
    ]);
    expect(seats).toHaveLength(8);
    expect(seats.map((s) => s.order)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    const angles = seats.map((s) => Math.atan2(-s.y, s.x));
    for (let i = 1; i < angles.length; i += 1) expect(angles[i]).toBeLessThanOrEqual(angles[i - 1] ?? Infinity);
    expect(seats.every((s) => s.y <= 0)).toBe(true);
  });
});

describe('shadowX', () => {
  it('projeta a sombra do lado oposto à luz, ampliada', () => {
    expect(shadowX(150, 200, 2)).toBe(100);
    expect(shadowX(250, 200, 2)).toBe(300);
    expect(shadowX(200, 200, 2)).toBe(200);
  });
});

describe('indicador ácido-base (Química)', () => {
  it('mapeia a largura da ilustração para pH 0 a 14, sem sair da escala', () => {
    expect(phAt(0)).toBe(0);
    expect(phAt(160)).toBe(7);
    expect(phAt(320)).toBe(14);
    expect(phAt(-40)).toBe(0);
    expect(phAt(400)).toBe(14);
  });

  it('classifica ácido, neutro e básico', () => {
    expect(indicatorState(2)).toBe('acid');
    expect(indicatorState(7)).toBe('neutral');
    expect(indicatorState(6)).toBe('neutral');
    expect(indicatorState(8)).toBe('neutral');
    expect(indicatorState(12)).toBe('base');
  });
});

describe('dupla hélice (Biologia)', () => {
  const LAYOUT_H = { top: 0, bottom: 100, center: 50, amplitude: 20, turns: 1.5, rungs: 8 };

  it('desenha as duas fitas espelhadas em torno do eixo', () => {
    const { strandA, strandB } = helix(LAYOUT_H, 0.4);
    strandA.forEach((point, i) => {
      expect(point.x + (strandB[i]?.x ?? Number.NaN)).toBeCloseTo(100);
      expect(Math.abs(point.x - 50)).toBeLessThanOrEqual(20 + 1e-9);
    });
  });

  it('meia volta troca as fitas de lugar', () => {
    const turned = helix(LAYOUT_H, Math.PI);
    helix(LAYOUT_H, 0).strandA.forEach((point, i) => expect(turned.strandB[i]?.x).toBeCloseTo(point.x));
  });

  it('liga as fitas com degraus que alternam os pares de bases', () => {
    const { rungs } = helix(LAYOUT_H, 0);
    expect(rungs).toHaveLength(8);
    expect(rungs.map((r) => r.pair)).toEqual([0, 1, 2, 3, 0, 1, 2, 3]);
    for (const rung of rungs) expect(rung.a + rung.b).toBeCloseTo(100);
  });
});

describe('propagação na rede neural (Inteligência Artificial)', () => {
  it('ativa só a entrada escolhida e zera neurônios ocultos negativos (ReLU)', () => {
    const { inputs, hidden } = forwardPass(0);
    expect(inputs).toEqual([1, 0, 0]);
    expect(hidden).toEqual([0.9, 0.6, 0, 0.1]);
  });

  it('leva entradas diferentes a saídas vencedoras diferentes', () => {
    expect(forwardPass(0).winner).toBe(0);
    expect(forwardPass(1).winner).toBe(1);
    expect(forwardPass(2).winner).toBe(1);
    const { output } = forwardPass(0);
    expect(output[0]).toBeCloseTo(1.15);
    expect(output[1]).toBeCloseTo(-0.12);
  });
});

describe('meio-somador (Engenharia da Computação)', () => {
  it('segue a tabela-verdade da soma de dois bits', () => {
    expect(halfAdder(0, 0)).toEqual({ sum: 0, carry: 0 });
    expect(halfAdder(0, 1)).toEqual({ sum: 1, carry: 0 });
    expect(halfAdder(1, 0)).toEqual({ sum: 1, carry: 0 });
    expect(halfAdder(1, 1)).toEqual({ sum: 0, carry: 1 });
  });

  it('percorre as quatro entradas em ciclo', () => {
    expect([0, 1, 2, 3, 4, -1].map(inputsAt)).toEqual([
      { a: 0, b: 0 },
      { a: 0, b: 1 },
      { a: 1, b: 0 },
      { a: 1, b: 1 },
      { a: 0, b: 0 },
      { a: 1, b: 1 },
    ]);
  });
});

describe('linhagem na árvore genealógica (Cortes e Dinastias)', () => {
  const PARENTS = { root: null, a: 'root', b: 'root', a1: 'a', a2: 'a', b1: 'b' };

  it('sobe do membro até o tronco', () => {
    expect(lineage(PARENTS, 'a2')).toEqual(['a2', 'a', 'root']);
    expect(lineage(PARENTS, 'b')).toEqual(['b', 'root']);
    expect(lineage(PARENTS, 'root')).toEqual(['root']);
  });

  it('ignora membro desconhecido e não entra em laço com dados malformados', () => {
    expect(lineage(PARENTS, 'z')).toEqual([]);
    expect(lineage({ x: 'y', y: 'x' }, 'x')).toEqual(['x', 'y']);
  });

  it('encontra o ponto mais próximo do ponteiro', () => {
    const points = [
      { x: 0, y: 0, id: 'a' },
      { x: 10, y: 0, id: 'b' },
    ];
    expect(nearestPoint(points, { x: 8, y: 3 })?.id).toBe('b');
    expect(nearestPoint(points, { x: 5, y: 0 })?.id).toBe('a');
    expect(nearestPoint([], { x: 0, y: 0 })).toBeNull();
  });
});

describe('silhuetas de épocas (Moda)', () => {
  it('nas extremidades e nos pontos de cada época, reproduz a silhueta da época', () => {
    expect(silhouetteAt(0)).toEqual(SILHOUETTES[0]);
    expect(silhouetteAt(1 / 3)).toEqual(SILHOUETTES[1]);
    expect(silhouetteAt(1)).toEqual(SILHOUETTES[3]);
    expect(silhouetteAt(-1)).toEqual(SILHOUETTES[0]);
    expect(silhouetteAt(2)).toEqual(SILHOUETTES[3]);
  });

  it('entre duas épocas, interpola continuamente', () => {
    const middle = silhouetteAt(1 / 6);
    expect(middle.hem).toBeCloseTo((78 + 30) / 2);
    expect(middle.waistY).toBeCloseTo((112 + 134) / 2);
  });

  it('a crinolina é a saia mais larga e a minissaia, a mais curta', () => {
    const widest = Math.max(...SILHOUETTES.map((s) => s.hem));
    const shortest = Math.min(...SILHOUETTES.map((s) => s.hemY));
    expect(SILHOUETTES[0]?.hem).toBe(widest);
    expect(SILHOUETTES[3]?.hemY).toBe(shortest);
  });

  it('indica a época mais próxima', () => {
    expect([0, 0.1, 0.2, 0.5, 0.8, 1].map(eraAt)).toEqual([0, 0, 1, 2, 2, 3]);
  });
});

describe('salto da jubarte (Brasil)', () => {
  it('sai da água, atinge a altura máxima no meio e volta', () => {
    expect(breach(0, 60, 80).lift).toBe(0);
    expect(breach(0.5, 60, 80).lift).toBe(60);
    expect(breach(1, 60, 80).lift).toBe(0);
    expect(breach(0.25, 60, 80).lift).toBeCloseTo(breach(0.75, 60, 80).lift);
  });

  it('avança e inclina o corpo de focinho para cima a focinho para baixo', () => {
    expect(breach(0, 60, 80)).toMatchObject({ dx: -40, noseUp: 50 });
    expect(breach(0.5, 60, 80)).toMatchObject({ dx: 0, noseUp: 0 });
    expect(breach(1, 60, 80)).toMatchObject({ dx: 40, noseUp: -50 });
    expect(breach(3, 60, 80)).toEqual(breach(1, 60, 80));
  });
});
