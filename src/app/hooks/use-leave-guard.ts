import { useEffect } from 'react';

/**
 * Pede ao navegador que confirme antes de fechar ou recarregar a página enquanto
 * `active` (pesquisa ou apresentação em andamento): sem persistência, sair perde a
 * partida. Limites da plataforma, por desenho dos navegadores:
 * - a mensagem é a genérica do navegador (texto próprio não é exibido);
 * - só aparece se o jogador já interagiu com a página (sempre verdade numa partida);
 * - em iOS/Safari móvel o aviso é pouco confiável, e nenhuma API o garante.
 * Não interfere nos cronômetros: só registra/remove um listener.
 */
export function useLeaveGuard(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    function confirmLeave(event: BeforeUnloadEvent) {
      event.preventDefault();
      // Navegadores antigos (ex.: Chrome < 119) só mostram o aviso com returnValue definido.
      event.returnValue = true;
    }
    window.addEventListener('beforeunload', confirmLeave);
    return () => window.removeEventListener('beforeunload', confirmLeave);
  }, [active]);
}
