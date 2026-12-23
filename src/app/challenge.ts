import { topicIdSchema, type Topic } from '../content/schema';

/**
 * Desafio por link: o endereço leva SÓ o id do tema (`?desafio=MAT-003`). Nada de
 * dificuldade, nome ou dado pessoal, e nenhum servidor envolvido.
 */
export const CHALLENGE_PARAM = 'desafio';

/**
 * Lê o tema de um desafio a partir da query string. A entrada vem de fora (link
 * compartilhado): é validada pelo mesmo schema dos ids do catálogo e precisa existir e
 * estar disponível no idioma atual. Qualquer outra coisa é ignorada (`null`).
 */
export function readChallengeTopic(
  search: string,
  topics: readonly Topic[],
  isAvailable: (topic: Topic) => boolean,
): Topic | null {
  const raw = new URLSearchParams(search).get(CHALLENGE_PARAM);
  const parsed = topicIdSchema.safeParse(raw);
  if (!parsed.success) return null;
  const topic = topics.find((candidate) => candidate.id === parsed.data);
  return topic && isAvailable(topic) ? topic : null;
}

/** Endereço do desafio a partir da página atual, sem outros parâmetros nem âncora. */
export function buildChallengeUrl(currentHref: string, topicId: string): string {
  const url = new URL(currentHref);
  url.search = '';
  url.hash = '';
  url.searchParams.set(CHALLENGE_PARAM, topicId);
  return url.toString();
}

/** Endereço sem o parâmetro do desafio (recarregar não reabre o convite). */
export function withoutChallenge(currentHref: string): string {
  const url = new URL(currentHref);
  url.searchParams.delete(CHALLENGE_PARAM);
  return url.toString();
}
