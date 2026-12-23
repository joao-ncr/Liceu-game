import { useEffect, useRef, useState } from 'react';

/**
 * Modo plateia (opcional): uma visão limpa da etapa cronometrada para projetar ou
 * mostrar a outras pessoas. Só muda a apresentação visual: o cronômetro, o prazo e as
 * transições continuam no núcleo, intactos.
 *
 * Recursos do navegador são "melhor esforço" e falham em silêncio quando ausentes ou
 * negados: tela cheia (Fullscreen API) e tela sempre acesa (Screen Wake Lock API, que o
 * navegador libera ao ocultar a aba; por isso é pedida de novo ao voltar).
 *
 * Sai com o botão, com Esc ou ao sair da tela cheia pelo navegador. Ao desmontar (ex.:
 * a etapa terminou sozinha), a tela cheia e a trava de tela são liberadas.
 */
export function useAudienceMode<TContainer extends HTMLElement, TToggle extends HTMLElement>() {
  const [active, setActive] = useState(false);
  const containerRef = useRef<TContainer>(null);
  const toggleRef = useRef<TToggle>(null);
  const wasActive = useRef(false);

  useEffect(() => {
    if (!active) {
      // Ao sair, o foco volta ao botão que abriu o modo (não se perde no documento).
      if (wasActive.current) toggleRef.current?.focus();
      wasActive.current = false;
      return;
    }
    wasActive.current = true;

    let disposed = false;
    let enteredFullscreen = false;
    let wakeLock: WakeLockSentinel | null = null;

    const container = containerRef.current;
    if (container && typeof container.requestFullscreen === 'function' && !document.fullscreenElement) {
      container
        .requestFullscreen()
        .then(() => {
          enteredFullscreen = true;
          if (disposed) void leaveFullscreen();
        })
        .catch(() => {
          // Negado ou sem gesto do usuário: o modo segue funcionando dentro da janela.
        });
    }

    function leaveFullscreen() {
      if (!document.fullscreenElement || typeof document.exitFullscreen !== 'function') return Promise.resolve();
      return document.exitFullscreen().catch(() => {});
    }

    function requestWakeLock() {
      if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
      navigator.wakeLock
        .request('screen')
        .then((lock) => {
          if (disposed) void lock.release();
          else wakeLock = lock;
        })
        .catch(() => {
          // Sem suporte, sem permissão ou economia de bateria: a tela apenas pode apagar.
        });
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(false);
    };
    const onFullscreenChange = () => {
      if (enteredFullscreen && !document.fullscreenElement) setActive(false);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') requestWakeLock();
    };

    requestWakeLock();
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      disposed = true;
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (wakeLock) void wakeLock.release().catch(() => {});
      if (enteredFullscreen) void leaveFullscreen();
    };
  }, [active]);

  return {
    active,
    enter: () => setActive(true),
    exit: () => setActive(false),
    containerRef,
    toggleRef,
  };
}
