import type { Difficulty } from '../../core/difficulty';

/**
 * Textos da interface em português (idioma de origem). Define o formato que todo
 * outro idioma precisa preencher por completo (`Messages`), checado pelo TypeScript.
 */
export const PT_BR = {
  difficulty: { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' } satisfies Record<Difficulty, string>,
  minutes: (seconds: number) => `${Math.round(seconds / 60)} min`,

  language: {
    label: 'Idioma',
  },

  links: {
    navLabel: 'Links do Liceu',
    rules: 'Regras',
    documentation: 'Documentação',
    newTab: '(abre em nova aba)',
  },

  /** Moldura da janela: título e endereço decorativos de cada tela. */
  window: {
    home: { title: 'Liceu - Um cantinho da internet para gente curiosa', address: 'liceu://inicio' },
    challenge: { title: 'Liceu - Você tem uma carta', address: 'liceu://desafio' },
    setup: { title: 'Liceu - Diretório', address: 'liceu://diretorio' },
    research: { title: 'Liceu - Explorando a web', address: 'liceu://pesquisa' },
    presentation: { title: 'Liceu - No ar', address: 'liceu://apresentacao' },
    curiosity: { title: 'Liceu - Almanaque', address: 'liceu://almanaque' },
    final: { title: 'Liceu - Fim da jornada', address: 'liceu://fim' },
  },

  footer: {
    madeFor: 'Feito para gente curiosa.',
    motto: 'A curiosidade é uma viagem.',
  },

  home: {
    tagline: 'Pesquise. Aprenda. Apresente.',
    description:
      'Um jogo para explorar temas curiosos, aprender por conta própria e compartilhar o que descobriu.',
    start: 'Começar',
    seal: 'Melhor visto com curiosidade',
    badges: ['Sem cadastro', 'Sem anúncios', 'Sem ranking', 'Em dois idiomas'],
  },

  setup: {
    back: 'Voltar',
    title: 'Escolha a dificuldade',
    subtitle: 'Cada nível traz um desafio diferente.',
    research: 'de pesquisa',
    presentation: 'de apresentação',
    filtersTitle: 'Filtros opcionais',
    filtersAll: 'Todas as categorias',
    filtersHint:
      'Sem seleção, o sorteio considera todas as categorias. Marcar uma categoria inclui todas as suas subcategorias.',
    filtersClear: 'Limpar filtros',
    selectedFilters: (count: number) => (count === 1 ? '1 seleção' : `${count} seleções`),
    start: 'Iniciar jogo',
    needsDifficulty: 'Escolha uma dificuldade para iniciar.',
    noEligibleTopics:
      'Nenhum tema disponível para esta dificuldade com os filtros escolhidos. Altere a dificuldade ou os filtros.',
  },

  rules: {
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
  },

  timer: {
    remaining: (stage: string) => `Tempo restante de ${stage}:`,
    finalMinute: 'Resta menos de um minuto.',
  },

  topic: {
    classification: 'Classificação do tema',
    untranslated: 'Este tema ainda não foi traduzido e aparece no idioma original.',
  },

  research: {
    stage: 'pesquisa',
    hint: 'Pesquise à vontade em outras abas: o cronômetro continua contando.',
    end: 'Encerrar pesquisa',
    documentTitle: (clock: string) => `${clock} · Pesquisa · Liceu`,
  },

  notes: {
    title: 'Notas',
    label: 'Suas notas para a apresentação',
    placeholder: 'Anote ideias, palavras-chave e a ordem do que vai contar…',
    ephemeral: 'As notas somem ao fim da partida e não são salvas.',
    characters: (count: number) => (count === 1 ? '1 caractere' : `${count} caracteres`),
    copy: 'Copiar notas',
    copied: 'Notas copiadas.',
    copyFailed: 'Não foi possível copiar. Selecione o texto e copie manualmente.',
  },

  audience: {
    enter: 'Modo plateia',
    exit: 'Sair do modo plateia',
    hint: 'Pressione Esc para sair. O cronômetro continua o mesmo.',
    researchTitle: 'Pesquisa em andamento',
    presentationTitle: 'Apresentação em andamento',
  },

  researchDone: {
    title: 'Pesquisa concluída!',
    message: 'Agora é hora de organizar suas ideias e preparar sua apresentação.',
    presentationLength: 'Duração da apresentação:',
    continue: 'Continuar',
  },

  presentation: {
    stage: 'apresentação',
    title: 'Apresente o que descobriu!',
    message: 'Compartilhe em voz alta suas ideias sobre o tema.',
    topicLabel: 'Tema',
    end: 'Encerrar apresentação',
    documentTitle: (clock: string) => `${clock} · Apresentação · Liceu`,
  },

  presentationDone: {
    title: 'Apresentação encerrada!',
    message: 'Você fez uma ótima exploração do tema.',
    conclude: 'Concluir',
  },

  curiosity: {
    title: 'Você sabia?',
    topicLabel: 'Tema',
    source: 'Fonte:',
    continue: 'Continuar',
  },

  challenge: {
    title: 'Você recebeu um desafio!',
    message: 'Alguém desafiou você a pesquisar e apresentar este tema no Liceu:',
    durations: (research: string, presentation: string) => `${research} de pesquisa e ${presentation} de apresentação`,
    accept: 'Aceitar desafio',
    decline: 'Prefiro sortear um tema',
  },

  share: {
    button: 'Desafiar alguém',
    title: 'Desafio no Liceu',
    text: (topic: string, duration: string) => `Pesquisei sobre “${topic}” em ${duration} no Liceu. Topa o desafio?`,
    copied: 'Link do desafio copiado. É só colar na conversa.',
    shared: 'Desafio compartilhado.',
    manual: 'Copie o link do desafio:',
  },

  final: {
    title: 'Parabéns!',
    message: 'Você concluiu sua partida no Liceu.',
    closing: 'Continuar aprendendo é sempre uma boa ideia.',
    playAgain: 'Jogar novamente',
    home: 'Voltar ao início',
  },
};

export type Messages = typeof PT_BR;
