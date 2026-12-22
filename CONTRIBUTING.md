# Como contribuir com o Liceu

Obrigado pelo interesse! O Liceu é um jogo web de aprendizado espontâneo: o jogador escolhe uma dificuldade, recebe um tema sorteado, pesquisa com tempo limitado e depois apresenta o que aprendeu. Este guia explica o que aceitamos, como preparar uma contribuição e como ela é revisada.

Ao participar, você concorda com o [Código de Conduta](CODE_OF_CONDUCT.md).

> **Licença:** a licença do projeto ainda está em definição pelo mantenedor. Enquanto não houver um arquivo `LICENSE`, Pull Requests podem ser abertos e discutidos, mas só serão incorporados depois que a licença estiver publicada.

## Prioridades

1. **Conteúdo (prioridade máxima):** novos temas, revisão de textos existentes e traduções. É a forma de contribuição mais valiosa e a que exige menos conhecimento técnico. Veja o [guia de conteúdo](docs/conteudo.md).
2. **Correções de bugs e acessibilidade:** com passos para reproduzir e, sempre que possível, um teste que falhe antes da correção.
3. **Mudanças no motor do jogo** (`src/core`: sorteio, filtros, cronômetro, fases, durações): só com **justificativa técnica** e revisão do mantenedor. Abra uma issue antes de escrever código, descrevendo o problema real, a alternativa mais simples considerada e o impacto nos testes.

## Escopo: o que não aceitamos sem discussão prévia

As regras do jogo são decisões de produto do mantenedor. Não abra Pull Requests que introduzam, sem uma issue aprovada antes:

- pontuação, ranking ou avaliação da apresentação;
- contas, login, banco de dados, backend ou histórico de partidas;
- analytics, rastreamento, cookies ou serviços de terceiros;
- mudanças nas durações, nas regras do sorteio ou no fluxo das etapas;
- novas dependências (cada uma precisa de justificativa: problema real, tamanho, licença e manutenção).

Na dúvida, abra uma issue de sugestão primeiro: é mais rápido para todos.

## Primeiros passos

Pré-requisitos: Node.js 22 ou superior e npm.

```bash
git clone https://github.com/<seu-usuario>/Liceu-game.git
cd Liceu-game
npm ci            # instala exatamente as versões do package-lock.json
npm run dev       # abre o jogo em http://localhost:5173
```

Antes de abrir um Pull Request, rode:

```bash
npm run check             # tipos + lint + todos os testes
npm run validate:content  # só a validação do catálogo (mais rápido ao editar temas)
npm run build             # build de produção
```

O mesmo conjunto roda automaticamente no GitHub (CI) em todo Pull Request.

## Fluxo de contribuição

1. Para algo além de uma correção pequena, abra ou comente uma issue antes.
2. Faça um fork e crie uma branch descritiva a partir da branch principal de desenvolvimento (ex.: `conteudo/temas-astronomia`, `fix/foco-dialogo`).
3. Faça mudanças pequenas e focadas: um assunto por Pull Request.
4. Use mensagens de commit no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/), em português: `feat(conteudo): adiciona temas de astronomia`, `fix(ui): ...`, `docs: ...`.
5. Abra o Pull Request preenchendo o modelo. O CI precisa passar.
6. Responda à revisão; o mantenedor pode pedir ajustes de texto, de escopo ou de testes.

## Padrões de qualidade

- **TypeScript estrito:** sem `any` e sem `@ts-ignore` sem justificativa em comentário.
- **Arquitetura:** `src/core` é TypeScript puro (sem React/DOM); `src/content` guarda o catálogo e sua validação; `src/app` só apresenta estado e aciona o núcleo. Detalhes no [CLAUDE.md](CLAUDE.md#5-arquitetura) e nas [ADRs](docs/adr/).
- **Testes:** toda mudança de comportamento vem com teste. Nunca enfraqueça ou remova asserções para o CI passar. Tempo e aleatoriedade são injetados: nada de esperas reais nem sorteio real em testes.
- **Textos da interface:** nunca escritos direto nos componentes; ficam centralizados nos arquivos de textos por idioma.
- **Acessibilidade:** HTML semântico, foco visível, navegação por teclado e contraste adequado.
- **Segurança e privacidade:** nada de segredos, `dangerouslySetInnerHTML`, `eval` ou coleta de dados pessoais.

## Reportar bugs e sugerir ideias

Use os modelos em **Issues → New issue**: relato de bug, sugestão de melhoria ou sugestão de tema (este último não exige saber programar).

Problemas de conduta não devem ser relatados em issues públicas: siga o canal indicado no [Código de Conduta](CODE_OF_CONDUCT.md#aplicação).
