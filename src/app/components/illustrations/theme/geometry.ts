/**
 * Geometria das ilustrações temáticas. Funções puras, separadas do desenho para que o
 * que a ilustração "ensina" (esforços numa treliça, equilíbrio de mercado, distribuição
 * de cadeiras) seja conferido por testes, e não só pelo olho.
 */

export const ART_WIDTH = 320;
export const ART_HEIGHT = 240;

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Ponto em coordenadas da ilustração para um ângulo em graus (0° à direita, sentido anti-horário). */
export function polar(center: Point, radius: number, degrees: number): Point {
  const radians = (degrees * Math.PI) / 180;
  return { x: center.x + radius * Math.cos(radians), y: center.y - radius * Math.sin(radians) };
}

// ---------- Engenharia: treliça Warren biapoiada com uma carga móvel ----------

export type MemberForce = 'compression' | 'tension';

export interface TrussMember {
  readonly id: string;
  readonly from: Point;
  readonly to: Point;
  readonly force: MemberForce;
}

export interface TrussLayout {
  readonly left: number;
  readonly right: number;
  readonly bottom: number;
  readonly top: number;
  readonly panels: number;
}

/**
 * Esforços numa treliça Warren biapoiada sob uma carga concentrada no tabuleiro. O banzo
 * superior fica sempre comprimido e o inferior tracionado. Nas diagonais, o sinal do
 * cortante muda na carga: à esquerda dela a diagonal que sobe para a direita ("/") é
 * comprimida e a que desce ("\") é tracionada; à direita, o contrário.
 */
export function trussMembers(layout: TrussLayout, loadX: number): TrussMember[] {
  const { left, right, bottom, top, panels } = layout;
  const step = (right - left) / panels;
  const bottomNode = (i: number): Point => ({ x: left + i * step, y: bottom });
  const topNode = (i: number): Point => ({ x: left + (i + 0.5) * step, y: top });
  const members: TrussMember[] = [];

  for (let i = 0; i < panels; i += 1) {
    members.push({ id: `b${i}`, from: bottomNode(i), to: bottomNode(i + 1), force: 'tension' });
    if (i < panels - 1) members.push({ id: `t${i}`, from: topNode(i), to: topNode(i + 1), force: 'compression' });

    const rising = { from: bottomNode(i), to: topNode(i) };
    const falling = { from: topNode(i), to: bottomNode(i + 1) };
    const risingLeftOfLoad = (rising.from.x + rising.to.x) / 2 < loadX;
    const fallingLeftOfLoad = (falling.from.x + falling.to.x) / 2 < loadX;
    members.push({ id: `r${i}`, ...rising, force: risingLeftOfLoad ? 'compression' : 'tension' });
    members.push({ id: `f${i}`, ...falling, force: fallingLeftOfLoad ? 'tension' : 'compression' });
  }
  return members;
}

// ---------- Economia: oferta e demanda lineares ----------

/** Oferta p = 1 + 0,8q; demanda p = a − 0,8q (a = intercepto da demanda). */
export function marketEquilibrium(demandIntercept: number): { quantity: number; price: number } {
  const quantity = (demandIntercept - 1) / 1.6;
  return { quantity, price: 1 + 0.8 * quantity };
}

// ---------- Política: hemiciclo e cadeiras por maiores restos ----------

export interface Seat extends Point {
  readonly order: number;
}

/** Cadeiras em fileiras concêntricas, ordenadas da esquerda para a direita (pelo ângulo). */
export function hemicycleSeats(center: Point, rows: readonly { radius: number; seats: number }[]): Seat[] {
  const seats = rows.flatMap(({ radius, seats: count }) =>
    Array.from({ length: count }, (_, k) => ({ angle: 180 - ((k + 0.5) * 180) / count, radius })),
  );
  seats.sort((a, b) => b.angle - a.angle || a.radius - b.radius);
  return seats.map(({ angle, radius }, order) => ({ ...polar(center, radius, angle), order }));
}

/**
 * Divide `total` cadeiras proporcionalmente às parcelas pelo método dos maiores restos
 * (Hare): cada grupo recebe a parte inteira da sua cota e as cadeiras que sobram vão aos
 * maiores restos. A soma é sempre exatamente `total`.
 */
export function largestRemainder(total: number, shares: readonly number[]): number[] {
  const sum = shares.reduce((acc, share) => acc + share, 0);
  if (total <= 0 || sum <= 0) return shares.map(() => 0);
  const quotas = shares.map((share) => (share / sum) * total);
  const seats = quotas.map(Math.floor);
  const remaining = total - seats.reduce((acc, value) => acc + value, 0);
  const byRemainder = quotas
    .map((quota, index) => ({ index, remainder: quota - Math.floor(quota) }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (let k = 0; k < remaining; k += 1) {
    const target = byRemainder[k % byRemainder.length];
    if (target) seats[target.index] = (seats[target.index] ?? 0) + 1;
  }
  return seats;
}

// ---------- Filosofia: sombra projetada na parede da caverna ----------

/**
 * Posição horizontal da sombra de um objeto na parede do fundo, com a luz atrás dele:
 * a sombra fica do lado oposto à luz e se afasta mais quanto maior a ampliação.
 */
export function shadowX(objectX: number, lightX: number, magnification: number): number {
  return lightX + (objectX - lightX) * magnification;
}

// ---------- Química: indicador ácido-base ----------

export type IndicatorState = 'acid' | 'neutral' | 'base';

/** pH de 0 a 14 ao longo da largura da ilustração (esquerda ácida, direita básica). */
export function phAt(x: number): number {
  return clamp((x / ART_WIDTH) * 14, 0, 14);
}

/** Faixa de cor de um indicador simplificado: ácido abaixo de 6, básico acima de 8. */
export function indicatorState(ph: number): IndicatorState {
  if (ph < 6) return 'acid';
  if (ph > 8) return 'base';
  return 'neutral';
}

// ---------- Biologia: dupla hélice ----------

export interface HelixLayout {
  readonly top: number;
  readonly bottom: number;
  readonly center: number;
  readonly amplitude: number;
  readonly turns: number;
  readonly rungs: number;
}

export interface HelixRung {
  readonly y: number;
  readonly a: number;
  readonly b: number;
  /** Par de bases (0 a 3), repetido ao longo da hélice: A–T, C–G, G–C, T–A. */
  readonly pair: number;
}

/**
 * Projeção de uma dupla hélice vista de lado: as duas fitas são senoides opostas em torno
 * do eixo, e girar a hélice é só avançar a fase. Meia volta (fase + π) troca as fitas de lugar.
 */
export function helix(layout: HelixLayout, phase: number, samples = 48) {
  const { top, bottom, center, amplitude, turns, rungs } = layout;
  const angleAt = (y: number) => (2 * Math.PI * turns * (y - top)) / (bottom - top) + phase;
  const strand = (sign: 1 | -1): Point[] =>
    Array.from({ length: samples + 1 }, (_, i) => {
      const y = top + ((bottom - top) * i) / samples;
      return { x: center + sign * amplitude * Math.sin(angleAt(y)), y };
    });
  const steps: HelixRung[] = Array.from({ length: rungs }, (_, i) => {
    const y = top + ((bottom - top) * (i + 0.5)) / rungs;
    const offset = amplitude * Math.sin(angleAt(y));
    return { y, a: center + offset, b: center - offset, pair: i % 4 };
  });
  return { strandA: strand(1), strandB: strand(-1), rungs: steps };
}

// ---------- Inteligência Artificial: propagação numa rede neural pequena ----------

/** Pesos fixos de exemplo (camada oculta × entrada e saída × camada oculta). */
export const NETWORK_WEIGHTS = {
  hidden: [
    [0.9, 0.1, -0.4],
    [0.6, -0.3, 0.2],
    [-0.5, 0.8, 0.3],
    [0.1, 0.4, 0.9],
  ],
  output: [
    [0.8, 0.7, -0.2, 0.1],
    [-0.3, 0.1, 0.6, 0.9],
  ],
} as const;

const relu = (value: number) => Math.max(0, value);
const dot = (weights: readonly number[], values: readonly number[]) =>
  weights.reduce((sum, weight, i) => sum + weight * (values[i] ?? 0), 0);

/**
 * Propagação direta com uma entrada ativa (one-hot): a camada oculta usa ReLU e a saída
 * vencedora é a de maior valor. Mostra como o mesmo conjunto de pesos leva entradas
 * diferentes a respostas diferentes.
 */
export function forwardPass(activeInput: number) {
  const inputs = NETWORK_WEIGHTS.hidden[0]?.map((_, i) => (i === activeInput ? 1 : 0)) ?? [];
  const hidden = NETWORK_WEIGHTS.hidden.map((row) => relu(dot(row, inputs)));
  const output = NETWORK_WEIGHTS.output.map((row) => dot(row, hidden));
  const winner = output.reduce((best, value, i) => (value > (output[best] ?? -Infinity) ? i : best), 0);
  return { inputs, hidden, output, winner };
}

// ---------- Engenharia da Computação: meio-somador ----------

export type Bit = 0 | 1;

/** Soma de dois bits com portas lógicas: soma = A XOR B, vai-um = A AND B. */
export function halfAdder(a: Bit, b: Bit): { sum: Bit; carry: Bit } {
  return { sum: (a ^ b) as Bit, carry: (a & b) as Bit };
}

/** As quatro combinações de entrada, na ordem da tabela-verdade (00, 01, 10, 11). */
export function inputsAt(step: number): { a: Bit; b: Bit } {
  const index = ((step % 4) + 4) % 4;
  return { a: (index >> 1) as Bit, b: (index & 1) as Bit };
}

// ---------- Cortes e Dinastias: linhagem numa árvore genealógica ----------

/** Caminho de um membro até o tronco da família, seguindo o mapa filho → pai (sem ciclos). */
export function lineage(parents: Readonly<Record<string, string | null>>, id: string): string[] {
  const path: string[] = [];
  let current: string | null | undefined = id;
  while (current != null && current in parents && !path.includes(current)) {
    path.push(current);
    current = parents[current];
  }
  return path;
}

/** Ponto mais próximo de `target` (o primeiro em caso de empate); `null` se a lista for vazia. */
export function nearestPoint<T extends Point>(points: readonly T[], target: Point): T | null {
  let best: T | null = null;
  let bestDistance = Infinity;
  for (const point of points) {
    const distance = Math.hypot(point.x - target.x, point.y - target.y);
    if (distance < bestDistance) {
      best = point;
      bestDistance = distance;
    }
  }
  return best;
}

// ---------- Moda: silhuetas de épocas ----------

export interface Silhouette {
  /** Meia largura da cintura e altura em que ela fica. */
  readonly waist: number;
  readonly waistY: number;
  /** Meia largura da barra e altura do comprimento da saia. */
  readonly hem: number;
  readonly hemY: number;
}

/**
 * Quatro silhuetas estilizadas, em ordem: saia-balão com crinolina (década de 1860),
 * cintura baixa e saia reta (1920), cintura marcada e saia rodada (1950) e minissaia (1960).
 */
export const SILHOUETTES: readonly Silhouette[] = [
  { waist: 13, waistY: 112, hem: 78, hemY: 206 },
  { waist: 24, waistY: 134, hem: 30, hemY: 182 },
  { waist: 15, waistY: 112, hem: 62, hemY: 194 },
  { waist: 22, waistY: 116, hem: 38, hemY: 160 },
];

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

/** Silhueta numa posição contínua de 0 (primeira época) a 1 (última), interpolando entre vizinhas. */
export function silhouetteAt(t: number): Silhouette {
  const position = clamp(t, 0, 1) * (SILHOUETTES.length - 1);
  const index = Math.min(Math.floor(position), SILHOUETTES.length - 2);
  const from = SILHOUETTES[index];
  const to = SILHOUETTES[index + 1];
  if (!from || !to) throw new Error('SILHOUETTES precisa de ao menos duas épocas');
  const local = position - index;
  return {
    waist: lerp(from.waist, to.waist, local),
    waistY: lerp(from.waistY, to.waistY, local),
    hem: lerp(from.hem, to.hem, local),
    hemY: lerp(from.hemY, to.hemY, local),
  };
}

/** Época mais próxima de uma posição contínua (índice em SILHOUETTES). */
export function eraAt(t: number): number {
  return Math.round(clamp(t, 0, 1) * (SILHOUETTES.length - 1));
}

// ---------- Brasil: salto de uma jubarte ----------

/**
 * Posição da baleia ao longo de um salto, de 0 (saindo da água) a 1 (voltando): a altura
 * segue uma parábola (máxima no meio), o corpo avança e o ângulo do focinho vai de
 * apontado para cima a apontado para baixo.
 */
export function breach(progress: number, height: number, travel: number) {
  const p = clamp(progress, 0, 1);
  return { lift: 4 * height * p * (1 - p), dx: (p - 0.5) * travel, noseUp: 50 - 100 * p };
}
