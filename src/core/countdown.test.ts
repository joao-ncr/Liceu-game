import { describe, expect, it } from 'vitest';
import {
  FINAL_STRETCH_MS,
  createCountdown,
  formatClock,
  isExpired,
  isFinalStretch,
  remainingFraction,
  remainingMs,
} from './countdown';

const T0 = 1_000_000;
const tenMinutes = createCountdown(T0, 600);

describe('createCountdown', () => {
  it('define o prazo final a partir do início e da duração', () => {
    expect(tenMinutes).toEqual({ startedAt: T0, durationMs: 600_000, deadline: T0 + 600_000 });
  });

  it('rejeita duração ou início inválidos em vez de criar um cronômetro enganoso', () => {
    expect(() => createCountdown(T0, 0)).toThrow(RangeError);
    expect(() => createCountdown(T0, -5)).toThrow(RangeError);
    expect(() => createCountdown(Number.NaN, 60)).toThrow(RangeError);
  });
});

describe('remainingMs', () => {
  it('conta regressivamente a partir do instante informado', () => {
    expect(remainingMs(tenMinutes, T0)).toBe(600_000);
    expect(remainingMs(tenMinutes, T0 + 1_500)).toBe(598_500);
    expect(remainingMs(tenMinutes, T0 + 599_999)).toBe(1);
  });

  it('não depende de quantas consultas foram feitas (sem deriva por ticks)', () => {
    // Uma consulta tardia (ex.: aba oculta por 7 min) dá o mesmo resultado que muitas.
    const direct = remainingMs(tenMinutes, T0 + 420_000);
    let viaTicks = 0;
    for (let t = T0; t <= T0 + 420_000; t += 250) viaTicks = remainingMs(tenMinutes, t);
    expect(direct).toBe(180_000);
    expect(viaTicks).toBe(direct);
  });

  it('fica em zero após o prazo e não excede a duração se o relógio voltar', () => {
    expect(remainingMs(tenMinutes, T0 + 10_000_000)).toBe(0);
    expect(remainingMs(tenMinutes, T0 - 5_000)).toBe(600_000);
  });
});

describe('isExpired', () => {
  it('expira exatamente no prazo final', () => {
    expect(isExpired(tenMinutes, tenMinutes.deadline - 1)).toBe(false);
    expect(isExpired(tenMinutes, tenMinutes.deadline)).toBe(true);
  });
});

describe('remainingFraction', () => {
  it('vai de 1 a 0', () => {
    expect(remainingFraction(tenMinutes, T0)).toBe(1);
    expect(remainingFraction(tenMinutes, T0 + 150_000)).toBe(0.75);
    expect(remainingFraction(tenMinutes, tenMinutes.deadline + 1)).toBe(0);
  });
});

describe('isFinalStretch', () => {
  it('sinaliza apenas o último minuto, antes do fim', () => {
    expect(isFinalStretch(tenMinutes, tenMinutes.deadline - FINAL_STRETCH_MS - 1)).toBe(false);
    expect(isFinalStretch(tenMinutes, tenMinutes.deadline - FINAL_STRETCH_MS)).toBe(true);
    expect(isFinalStretch(tenMinutes, tenMinutes.deadline - 1)).toBe(true);
    expect(isFinalStretch(tenMinutes, tenMinutes.deadline)).toBe(false);
  });
});

describe('formatClock', () => {
  it.each([
    [600_000, '10:00'],
    [599_001, '10:00'],
    [599_000, '9:59'],
    [61_000, '1:01'],
    [60_000, '1:00'],
    [1, '0:01'],
    [0, '0:00'],
    [-500, '0:00'],
  ])('%i ms → %s', (ms, expected) => {
    expect(formatClock(ms)).toBe(expected);
  });
});
