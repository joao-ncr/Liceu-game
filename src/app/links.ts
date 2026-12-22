/**
 * Fonte única dos links externos exibidos no jogo (decisão D7 do PO).
 * `null` oculta o link na interface: a documentação só será exibida quando a URL
 * do repositório do projeto for definida (não apontar para o perfil pessoal).
 */
export interface ExternalLinks {
  readonly github: string | null;
  readonly linkedin: string | null;
  readonly documentation: string | null;
}

export const EXTERNAL_LINKS: ExternalLinks = {
  github: 'https://github.com/joao-ncr',
  linkedin: 'https://www.linkedin.com/in/joao-ncr/',
  documentation: null,
};
