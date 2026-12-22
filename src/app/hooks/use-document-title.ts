import { useEffect } from 'react';

/**
 * Define o título da aba enquanto o componente estiver montado e restaura o
 * anterior ao desmontar. Durante a pesquisa o jogador fica em outras abas:
 * o tempo restante no título da aba do Liceu fica visível de qualquer lugar.
 */
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
