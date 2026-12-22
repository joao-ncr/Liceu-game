import { useEffect, useEffectEvent } from 'react';

/** Frequência de atualização da tela. Não afeta o cálculo do tempo, só a fluidez. */
export const TICK_INTERVAL_MS = 250;

/**
 * Enquanto `active`, consulta o relógio periodicamente e entrega o instante atual.
 *
 * O intervalo só serve para redesenhar: o tempo restante é sempre recalculado do
 * deadline no núcleo. Em abas ocultas o navegador estrangula `setInterval` (até 1x/min),
 * por isso também consultamos o relógio assim que a página volta a ficar visível
 * (`visibilitychange`) ou é restaurada do cache de navegação (`pageshow`).
 */
export function useTicker(active: boolean, onTick: (now: number) => void, clock: () => number): void {
  const tick = useEffectEvent(() => onTick(clock()));

  useEffect(() => {
    if (!active) return;

    const onVisible = () => {
      if (document.visibilityState === 'visible') tick();
    };
    const id = setInterval(() => tick(), TICK_INTERVAL_MS);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', onVisible);

    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', onVisible);
    };
  }, [active]);
}
