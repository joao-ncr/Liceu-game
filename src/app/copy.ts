import type { Difficulty } from '../core/difficulty';
import type { IconName } from './components/Icon';

/** Textos exibidos ao jogador (pt-BR), centralizados para revisão editorial. */

export const DIFFICULTY_COPY: Readonly<Record<Difficulty, { label: string; icon: IconName }>> = {
  easy: { label: 'Fácil', icon: 'leaf' },
  medium: { label: 'Médio', icon: 'column' },
  hard: { label: 'Difícil', icon: 'star' },
};

export function formatMinutes(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  return `${minutes} min`;
}

export const HOME_COPY = {
  tagline: 'Pesquise. Aprenda. Apresente.',
  description:
    'Um jogo para explorar temas curiosos, aprender por conta própria e compartilhar o que descobriu.',
  start: 'Começar',
} as const;

export const SETUP_COPY = {
  back: 'Voltar',
  title: 'Escolha a dificuldade',
  subtitle: 'Cada nível traz um desafio diferente.',
  research: 'de pesquisa',
  presentation: 'de apresentação',
  filtersTitle: 'Filtros opcionais',
  filtersAll: 'Todas as categorias',
  filtersHint: 'Sem seleção, o sorteio considera todas as categorias. Marcar uma categoria inclui todas as suas subcategorias.',
  filtersClear: 'Limpar filtros',
  start: 'Iniciar jogo',
  needsDifficulty: 'Escolha uma dificuldade para iniciar.',
  noEligibleTopics:
    'Nenhum tema disponível para esta dificuldade com os filtros escolhidos. Altere a dificuldade ou os filtros.',
} as const;

export function selectedFiltersLabel(count: number): string {
  if (count === 0) return SETUP_COPY.filtersAll;
  return count === 1 ? '1 seleção' : `${count} seleções`;
}

export const RULES_COPY = {
  title: 'Como jogar',
  close: 'Fechar regras',
  steps: [
    'Escolha a dificuldade. Se quiser, restrinja as categorias nos filtros opcionais.',
    'Um tema é sorteado para você, com uma orientação do que investigar.',
    'Pesquise durante o tempo de pesquisa. Ao final, apresente em voz alta o que aprendeu durante o tempo de apresentação.',
  ],
  timesCaption: 'Tempo de cada etapa',
  columns: { difficulty: 'Dificuldade', research: 'Pesquisa', presentation: 'Apresentação' },
  notes: [
    'O cronômetro não pausa. Você pode encerrar uma etapa antes do fim; ao zerar, o jogo avança sozinho.',
    'Não há pontuação, ranking nem avaliação: o objetivo é a curiosidade.',
  ],
} as const;

export const TIMER_COPY = {
  remaining: (stage: string) => `Tempo restante de ${stage}:`,
  finalMinute: 'Resta menos de um minuto.',
} as const;

export const RESEARCH_COPY = {
  stage: 'pesquisa',
  hint: 'Pesquise à vontade em outras abas: o cronômetro continua contando.',
  end: 'Encerrar pesquisa',
  documentTitle: (clock: string) => `${clock} · Pesquisa · Liceu`,
} as const;

export const RESEARCH_DONE_COPY = {
  title: 'Pesquisa concluída!',
  message: 'Agora é hora de organizar suas ideias e preparar sua apresentação.',
  presentationLength: 'Duração da apresentação:',
  continue: 'Continuar',
} as const;

export const PRESENTATION_COPY = {
  stage: 'apresentação',
  title: 'Apresente o que descobriu!',
  message: 'Compartilhe em voz alta suas ideias sobre o tema.',
  topicLabel: 'Tema',
  end: 'Encerrar apresentação',
  documentTitle: (clock: string) => `${clock} · Apresentação · Liceu`,
} as const;

export const PRESENTATION_DONE_COPY = {
  title: 'Apresentação encerrada!',
  message: 'Você fez uma ótima exploração do tema.',
  conclude: 'Concluir',
} as const;

export const FINAL_COPY = {
  title: 'Parabéns!',
  message: 'Você concluiu sua partida no Liceu.',
  closing: 'Continuar aprendendo é sempre uma boa ideia.',
  playAgain: 'Jogar novamente',
  home: 'Voltar ao início',
} as const;
