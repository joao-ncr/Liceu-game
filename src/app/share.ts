/**
 * Compartilhamento do desafio. No celular usa o menu nativo do sistema (Web Share); no
 * computador copia texto + link para a área de transferência. Sem SDK de terceiros nem
 * rastreamento: o navegador decide para onde a mensagem vai.
 */

export interface ShareMessage {
  readonly title: string;
  readonly text: string;
  readonly url: string;
}

export interface ShareCapabilities {
  readonly share: ((data: ShareData) => Promise<void>) | null;
  readonly clipboard: Pick<Clipboard, 'writeText'> | null;
  /** Toque como entrada principal: aí o menu nativo é o caminho natural. */
  readonly prefersNativeShare: boolean;
}

/** shared: menu nativo concluído; copied: link na área de transferência; manual: o jogador copia. */
export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'manual';

export function browserShareCapabilities(): ShareCapabilities {
  const nav = typeof navigator === 'undefined' ? null : navigator;
  const canShare = nav !== null && typeof nav.share === 'function';
  return {
    share: canShare ? (data) => nav.share(data) : null,
    clipboard: nav?.clipboard ?? null,
    prefersNativeShare:
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches,
  };
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export async function shareChallenge(message: ShareMessage, capabilities: ShareCapabilities): Promise<ShareOutcome> {
  const { share, clipboard, prefersNativeShare } = capabilities;

  async function tryNative(): Promise<ShareOutcome | null> {
    if (!share) return null;
    try {
      await share({ title: message.title, text: message.text, url: message.url });
      return 'shared';
    } catch (error) {
      // Fechar o menu não é erro; outras falhas seguem para a próxima alternativa.
      return isAbort(error) ? 'cancelled' : null;
    }
  }

  async function tryCopy(): Promise<ShareOutcome | null> {
    if (!clipboard) return null;
    try {
      await clipboard.writeText(`${message.text} ${message.url}`);
      return 'copied';
    } catch {
      return null;
    }
  }

  const attempts = prefersNativeShare ? [tryNative, tryCopy] : [tryCopy, tryNative];
  for (const attempt of attempts) {
    const outcome = await attempt();
    if (outcome) return outcome;
  }
  return 'manual';
}
