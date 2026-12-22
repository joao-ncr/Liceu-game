import { useEffect, useRef } from 'react';

/**
 * Ao trocar de tela sem recarregar a página, o foco do teclado e do leitor de tela
 * ficaria no botão que deixou de existir. Movemos o foco para o título da nova tela.
 * Na primeira tela da sessão (`enabled = false`) o foco natural do navegador é mantido.
 */
export function useHeadingFocus<T extends HTMLElement>(enabled: boolean) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (enabled) ref.current?.focus();
  }, [enabled]);
  return ref;
}
