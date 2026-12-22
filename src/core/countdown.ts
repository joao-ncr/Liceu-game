/**
 * Cronômetro regressivo puro, baseado em timestamp-alvo (deadline).
 *
 * O tempo restante é sempre recalculado a partir do instante atual informado
 * (`now`, em ms), nunca acumulado por ticks: atrasos de renderização, intervalos
 * estrangulados em abas ocultas ou suspensões do sistema não causam deriva.
 * TypeScript puro, sem React/DOM; o relógio entra por parâmetro.
 */

export interface Countdown {
  /** Instante de início, em ms (mesma base do relógio usado em `now`). */
  readonly startedAt: number;
  readonly durationMs: number;
  /** Instante em que o tempo se esgota: startedAt + durationMs. */
  readonly deadline: number;
}

/** Janela de "último minuto" para o alerta visual (decisão D4 do PO). */
export const FINAL_STRETCH_MS = 60_000;

export function createCountdown(startedAt: number, durationSeconds: number): Countdown {
  if (!Number.isFinite(startedAt)) throw new RangeError(`Instante de início inválido: ${startedAt}`);
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    throw new RangeError(`Duração deve ser positiva; recebeu ${durationSeconds}`);
  }
  const durationMs = durationSeconds * 1000;
  return { startedAt, durationMs, deadline: startedAt + durationMs };
}

/**
 * Tempo restante em ms, limitado a [0, durationMs]. O limite superior protege
 * contra relógio que volta no tempo (ajuste manual do sistema).
 */
export function remainingMs(countdown: Countdown, now: number): number {
  return Math.min(countdown.durationMs, Math.max(0, countdown.deadline - now));
}

export function isExpired(countdown: Countdown, now: number): boolean {
  return now >= countdown.deadline;
}

/** Fração do tempo que ainda resta, de 1 (início) a 0 (fim). */
export function remainingFraction(countdown: Countdown, now: number): number {
  return remainingMs(countdown, now) / countdown.durationMs;
}

/** Está no último minuto (e ainda não terminou)? */
export function isFinalStretch(countdown: Countdown, now: number): boolean {
  const remaining = remainingMs(countdown, now);
  return remaining > 0 && remaining <= FINAL_STRETCH_MS;
}

/**
 * Formata como "m:ss", arredondando os segundos para cima: o início mostra a
 * duração cheia (10:00) e "0:00" só aparece quando o tempo de fato terminou.
 */
export function formatClock(ms: number): string {
  const totalSeconds = Math.ceil(Math.max(0, ms) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
