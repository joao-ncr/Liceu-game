# Liceu

Jogo web de aprendizado espontâneo: você recebe um assunto aleatório, tem alguns minutos para pesquisá-lo e depois apresenta oralmente o que aprendeu.

## Objetivo

Divertir, estimular a curiosidade e incentivar o aprendizado sobre assuntos variados. O jogo é individual, mas fica acessível pela internet para que amigos também possam jogar.

## Mecânica principal

Cada partida tem três etapas:

1. **Escolha da dificuldade** (feita pelo jogador).
2. **Sorteio de um assunto** compatível com a dificuldade (apenas o assunto é aleatório; quem abre um link de desafio pode aceitar o tema recebido em vez de sortear).
3. **Pesquisa cronometrada**, seguida de **apresentação cronometrada**.

| Dificuldade | Pesquisa | Apresentação |
|---|---:|---:|
| Fácil | 15 min | 5 min |
| Médio | 10 min | 4 min |
| Difícil | 10 min | 4 min |

Não há pontuação, ranking nem avaliação da apresentação. Cada partida é independente (sem contas ou histórico); o navegador guarda apenas o idioma escolhido.

## Funcionalidades

> Detalhes em [Estado atual](#estado-atual-do-desenvolvimento).

- Seleção de dificuldade e, opcionalmente, de categorias/subcategorias; sorteio de tema com direcionamento investigativo.
- Aviso do navegador ao tentar fechar ou recarregar a página durante a pesquisa ou a apresentação.
- Cronômetros de pesquisa e apresentação sem pausa, com encerramento antecipado, transição automática ao fim do tempo, alerta visual no último minuto e contagem imune a atrasos da interface e à troca de abas.
- Tela "Você sabia?" após a apresentação, com uma curiosidade verificável sobre o tema da partida e sua fonte; depois, encerramento com "Jogar novamente", "Voltar ao início" e "Desafiar alguém".
- Categorias e assuntos extensíveis por dados, sem alterar a lógica do jogo.
- Interface com identidade própria e responsiva (desktop e mobile).
- Interface e catálogo em português e inglês, com seletor de idioma em todas as telas e preferência lembrada no navegador. Todos os temas estão traduzidos; em inglês, tema sem tradução nunca é sorteado.

## Stack tecnológica

Vite · React · TypeScript (strict) · Zod · Vitest + Testing Library · ESLint. Fonte Source Serif 4 auto-hospedada nos títulos (`@fontsource-variable`, licença OFL-1.1, apenas subconjunto latin; sem CDN) e fontes do sistema no restante. Versões em [package.json](package.json). Justificativas e alternativas descartadas em [CLAUDE.md](CLAUDE.md#4-stack-e-justificativa).

## Identidade visual e recursos gráficos

O Liceu se apresenta como um pequeno site pessoal da internet de 1996–2004: céu estrelado, janelas de navegador, papel rasgado, selos 88×31, links sublinhados e pixel art.

- **Toda a arte é original do projeto.** Os desenhos em pixel art são texto em [sprites.ts](src/app/components/pixel/sprites.ts) (cada caractere é um pixel); estrelas, papel e bosque são SVGs em `src/app/assets/`; bordas, botões, selos e recortes são CSS.
- **Único recurso externo:** a fonte Source Serif 4 (SIL Open Font License 1.1).
- **Referências consultadas, sem copiar arquivos ou código:** Space Jam (1996), Cameron's World, [sweetEMBED](https://sweetembed.neocities.org/) (sem licença declarada nas páginas consultadas) e [ThemeKings](https://www.themekings.net/) (permite alterar os modelos gratuitos, mas não trata de redistribuição).

## Arquitetura em alto nível

Aplicação estática (sem backend). Três camadas com dependência em um só sentido:

- **`src/core`** — regras do jogo em TypeScript puro (sem React/DOM), testáveis de forma determinística.
- **`src/content`** — catálogo (categoria → subcategoria → tema) em JSON, validado por schema e integridade referencial na carga.
- **`src/app`** — interface React, que apenas apresenta estado e aciona o núcleo.

## Estrutura de diretórios

```
├─ CLAUDE.md            governança técnica (sessões do Claude Code)
├─ README.md  CONTRIBUTING.md  CODE_OF_CONDUCT.md
├─ .github/           modelos de issue/PR e workflows (CI e deploy)
├─ package.json  tsconfig.json  vite.config.ts  eslint.config.js
├─ index.html
├─ public/            arquivos estáticos copiados como estão (favicon)
├─ docs/adr/          decisões arquiteturais (ADR)
├─ docs/conteudo.md   guia de contribuição de conteúdo
└─ src/
   ├─ main.tsx
   ├─ app/              interface React: telas, componentes, estilos e textos por idioma (i18n/)
   ├─ core/             dificuldades, filtragem e sorteio, preparação da partida, cronômetro e fases + testes
   ├─ content/          schema, validação, catálogo validado, data/content.json (170 temas) e data/translations/
   └─ test/setup.ts
```

## Pré-requisitos

- Node.js 22 ou superior (desenvolvido com Node 24) e npm.
- Git (opcional, para contribuir).

## Instalação

```bash
npm install
```

## Execução local

```bash
npm run dev       # servidor de desenvolvimento
npm run build     # build estático em dist/
npm run preview   # serve o build localmente
```

## Testes e verificações

```bash
npm test          # testes (Vitest)
npm run validate:content # só a validação do catálogo real
npm run typecheck # checagem de tipos
npm run lint      # ESLint
npm run check     # typecheck + lint + testes
```

Integração contínua: o workflow [CI](.github/workflows/ci.yml) roda em todo Pull Request e em pushes para `main` e `feat/**`, com instalação reproduzível (`npm ci`, Node da versão em `.nvmrc`), TypeScript, lint, validação do catálogo, testes e build de produção.

## Como contribuir

Contribuições de conteúdo (novos temas, revisões e traduções) são a prioridade do projeto e não exigem experiência com programação. Leia o [guia de contribuição](CONTRIBUTING.md), o [guia de conteúdo](docs/conteudo.md) e o [Código de Conduta](CODE_OF_CONDUCT.md). Ideias de tema podem ser enviadas pelo formulário **Sugestão de tema** em Issues.

## Catálogo de temas

Os temas ficam em [src/content/data/content.json](src/content/data/content.json): `categories` (cada uma com suas `subcategories`) e `topics`. Para cadastrar um tema (somente com aprovação do PO), acrescente em `topics`:

```json
{
  "id": "MAT-011",
  "title": "Título do tema",
  "guidance": "Investigue ... (orientação de pesquisa, sem entregar a resposta)",
  "curiosity": "Fato curto e verificável sobre o tema.",
  "source": { "label": "Nome da fonte", "url": "https://..." },
  "categoryId": "ciencias",
  "subcategoryId": "matematica",
  "difficulty": "easy"
}
```

`difficulty` aceita `easy`, `medium` ou `hard`. Nova categoria ou subcategoria: acrescente em `categories` com `id` em kebab-case. Rode `npm test`: a validação acusa ids repetidos ou fora do padrão, campos ausentes ou desconhecidos e referências inválidas. Todo tema precisa da tradução completa (título, direcionamento e curiosidade) em `translations/en.json`. O teste de distribuição editorial (10 temas por subcategoria, 4 fáceis/4 médios/2 difíceis; totais derivados da taxonomia aprovada) precisa ter a taxonomia atualizada junto quando o PO aprovar uma ampliação.

## Publicação (GitHub Pages)

Endereço previsto: **https://joao-ncr.github.io/Liceu-game/** (HTTPS automático do GitHub Pages).

- O workflow [Deploy](.github/workflows/deploy.yml) roda a cada push em `main` (ou manualmente em Actions → Deploy → Run workflow): `npm ci` → `npm run check` → `npm run build` → publicação de `dist/`. Nada é publicado se a verificação falhar.
- O build usa caminhos relativos (`base: './'` em [vite.config.ts](vite.config.ts)): funciona em `/Liceu-game/` e também num domínio próprio, sem reconfigurar. Fontes, favicon e scripts são servidos do próprio site (sem CDN).
- O jogo é uma página única, sem rotas: não precisa de `404.html` nem de redirecionamentos.
- Sem custo e sem contas novas: usa o GitHub Pages de repositório público e o GitHub Actions.

**Ativação (manual, uma única vez, feita pelo dono do repositório):**

1. No GitHub, abra o repositório → **Settings** → **Pages**.
2. Em **Build and deployment** → **Source**, escolha **GitHub Actions**.
3. Leve o código para `main` (por Pull Request de `feat/mvp-jogavel` para `main`). O push em `main` dispara o deploy; o endereço aparece em **Settings → Pages** e no resumo da execução em **Actions**.
Se o código chegar a `main` antes do passo 2, o deploy falha na etapa `configure-pages` (Pages ainda desativado): depois de ativar, abra **Actions → Deploy (GitHub Pages)** e use **Re-run all jobs** (ou **Run workflow**).

4. Opcional: em **Settings → Pages**, confirme **Enforce HTTPS** (já ativo por padrão em `github.io`).

Para publicar a partir de outra branch sem passar por `main`, é preciso liberá-la em **Settings → Environments → github-pages → Deployment branches** e disparar o workflow manualmente.

## Estado atual do desenvolvimento

**Fase: Open Source — MVP concluído; governança, CI e internacionalização em andamento.**

Existe:
- Estrutura do projeto, tooling (build, typecheck, lint, testes) e documentação.
- Configuração aprovada das durações por dificuldade (`src/core/difficulty.ts`).
- Catálogo editorial (5 categorias, 17 subcategorias, 170 temas: 10 por subcategoria, 4 fáceis/4 médios/2 difíceis), cada tema com curiosidade e fonte, com schema e validação de integridade (`src/content`).
- Motor de filtragem e sorteio (`src/core/topic-draw.ts`): dificuldade obrigatória, categorias/subcategorias por união (nenhuma marcada = todas), sem repetição na sessão até esgotar os elegíveis, tratamento explícito de ausência de temas.
- Identidade visual "Web Pessoal": tokens, texturas, pixel art própria e componentes base ([detalhes](#identidade-visual-e-recursos-gráficos)).
- Home (logotipo sobre o globo, com regras em painel interno e links para GitHub, LinkedIn e documentação em volta) e preparação da partida (fichas de dificuldade, diretório de categorias/subcategorias recolhido, sorteio via `prepareMatch`, aviso de ausência de temas).
- Tela de pesquisa: tema em destaque, cronômetro regressivo por prazo final (sem deriva, correto ao alternar abas), barra de progresso, alerta visual e anúncio único no último minuto, tempo restante no título da aba, encerramento antecipado e automático (exatamente uma vez).
- Transição "Pesquisa concluída!" sem consumir tempo: o cronômetro da apresentação só começa em "Continuar".
- Apresentação cronometrada (mesmo cronômetro, alerta e tratamento de abas), com encerramento antecipado ou automático.
- "Apresentação encerrada!" com "Concluir", tela "Você sabia?" (tema da partida, curiosidade, fonte como link externo e "Continuar"; sem cronômetro nem pontuação) e tela final com ilustração, "Jogar novamente" (volta à preparação com as escolhas mantidas, sem repetir tema na sessão) e "Voltar ao início" e, discreto, "Desafiar alguém".
- Responsividade (desktop-first, tablet e mobile, cabeçalho fixo com o cronômetro), `prefers-reduced-motion`, foco gerenciado entre telas e testes da jornada completa.
- Decisão de arquitetura do cronômetro e das fases registrada em [docs/adr/0001](docs/adr/0001-cronometro-por-prazo-e-maquina-de-fases.md).
- Governança para contribuições (CONTRIBUTING, Código de Conduta, modelos de issue/PR, guia de conteúdo) e CI no GitHub Actions.
- Workflow de deploy no GitHub Pages (build verificado + publicação de `dist/`), validado localmente servindo o build em `/Liceu-game/`.
- Interface em português e inglês ([ADR 0002](docs/adr/0002-internacionalizacao.md)): textos por idioma em `src/app/i18n/`, seletor acessível no cabeçalho, atributo `lang` do documento atualizado, preferência salva (`localStorage`, só o idioma) e fallback para português. Trocar o idioma durante a partida não afeta tema nem cronômetro.
- Aviso de saída: durante pesquisa e apresentação, o navegador pede confirmação antes de fechar ou recarregar (`beforeunload`; mensagem padrão do navegador, pouco confiável em iOS/Safari móvel). Inativo nas demais telas.
- Bloco de notas efêmero: aberto na pesquisa e recolhido na apresentação, só em memória da partida (apagado ao iniciar outra partida ou sair dela), com limite de 2.000 caracteres e opção "Copiar notas".
- Modo plateia opcional na pesquisa e na apresentação: tema em destaque e cronômetro discreto, tela cheia e tela acesa quando o navegador permite; sai com botão ou Esc, sem afetar o cronômetro.
- Desafio por link: "Desafiar alguém" na tela final envia só o id do tema (`?desafio=MAT-003`), pelo menu nativo no celular ou copiando no computador; quem abre vê o convite e pode aceitar (sem sorteio) ou sortear outro tema. Parâmetro validado contra o catálogo ([ADR 0003](docs/adr/0003-desafio-por-link.md)).
- Ilustrações temáticas interativas, uma por subcategoria (sequência de Fibonacci, interferência de ondas, rotas de rede, treliça com carga móvel, caverna de Platão, astrolábio, película de cinema, arco de aduelas, oferta e demanda, hemiciclo parlamentar, indicador de pH num erlenmeyer, dupla hélice de DNA, rede neural, meio-somador com portas lógicas, árvore genealógica, salto de uma jubarte, silhuetas de épocas): na pesquisa, apresentação, modo plateia, curiosidade e convite de desafio; reagem ao ponteiro/toque só na curiosidade e no convite (paradas durante a partida) e param com `prefers-reduced-motion`.
- Catálogo bilíngue: traduções por id em `src/content/data/translations/en.json`, validadas contra o catálogo, sem duplicar ids. Inglês cobre todas as categorias/subcategorias e todos os temas (título, direcionamento e curiosidade). Em inglês, só temas traduzidos são elegíveis ao sorteio; isso corrigiu partidas que às vezes apareciam em português (tema sorteado sem tradução), com teste de regressão sobre o catálogo real.

Site publicado no GitHub Pages a partir de `main`. Fora do escopo por decisão do PO: compartilhamento de resumo ou resultado (só o desafio por link é compartilhável).

Os 100 temas originais (curiosidades, fontes e traduções para o inglês) foram revisados e aprovados pelo Product Owner em dezembro de 2026.

Ampliação aprovada pelo Product Owner em dezembro de 2026: Química, Biologia, Inteligência Artificial, Engenharia da Computação, Cortes e Dinastias, Brasil e Moda (70 temas novos, com fontes lidas e conferidas; 18 citam a Wikipédia, quando a fonte institucional não pôde ser lida). As traduções para o inglês desses temas também foram revisadas pelo Product Owner.
