# CLAUDE.md — Liceu

Governança técnica para sessões do Claude Code. Leia inteiro antes de alterar o projeto. Em conflito entre este arquivo e uma suposição sua, este arquivo prevalece. Em conflito com uma instrução explícita do Product Owner (PO), siga o PO e atualize este arquivo.

## 1. Projeto

Jogo web individual de aprendizado espontâneo: o jogador escolhe uma dificuldade, recebe um assunto aleatório, pesquisa por tempo limitado e depois o apresenta oralmente. Objetivo: entretenimento, curiosidade e aprendizado. Acessível pela internet (desktop e mobile), hospedagem estática gratuita.

**Papéis:** o PO define regras, mecânicas, categorias, experiência e prioridades. Um agente de arquitetura apoia especificação e documentação. O Claude Code analisa, implementa, testa e mantém a documentação.

## 2. Regras de produto APROVADAS (não alterar sem autorização do PO)

1. Partida em 3 etapas: (1) escolha da dificuldade, (2) sorteio de assunto da dificuldade escolhida, (3) pesquisa cronometrada seguida de apresentação cronometrada.
2. Dificuldade escolhida pelo jogador; **somente o assunto é sorteado**. Única exceção (aprovada pelo PO): o desafio recebido por link (regra 15), em que o jogador aceita o tema escolhido por quem desafiou; aí não há sorteio e valem as durações da dificuldade editorial do tema.
3. Durações (fonte única: `src/core/difficulty.ts`):

   | Dificuldade | Pesquisa | Apresentação |
   |---|---:|---:|
   | Fácil | 15 min | 5 min |
   | Médio | 10 min | 4 min |
   | Difícil | 10 min | 4 min |

4. Complexidade do assunto compatível com a dificuldade, atribuída editorialmente como atributo fixo do tema (nunca inferida por IA ou calculada). Fácil: conceito acessível, explicável com exemplos. Médio: conectar conceitos, mecanismos ou comparar perspectivas. Difícil: questão específica, implicações ou controvérsias, sem exigir conhecimento especializado inacessível.
5. Categorias, subcategorias e temas são definidos pelo PO (catálogo editorial aprovado em `src/content/data/content.json`: 5 categorias, 17 subcategorias, 170 temas; cada subcategoria com 4 fáceis, 4 médios e 2 difíceis; cada tema com curiosidade e fonte). **Nunca inventar, reescrever ou acrescentar temas sem autorização.** Deve ser possível cadastrar/editar/ampliar conteúdo sem alterar a lógica central.
6. Cronômetros: contagem regressiva com barra de progresso discreta; sem pausa e sem som; avanço manual discreto ("Encerrar pesquisa"/"Encerrar apresentação") e transição automática ao zerar; alerta apenas visual no último minuto (cor ocre escuro + um único anúncio acessível); sem deriva por atrasos/re-renders da UI; continua correto ao alternar abas. Ao fim da pesquisa há uma tela de transição: o cronômetro da apresentação só começa quando o jogador clica em "Continuar" (decisões D1, D2 e D4 do PO).
7. Encerramento: tela de conclusão da apresentação com "Concluir"; depois, a tela "Você sabia?" com o nome do tema da partida, uma curiosidade curta e verificável sobre ele (atributo fixo do tema, nunca sorteada à parte), a fonte quando houver (link externo) e "Continuar"; por fim, a tela final com ilustração, as ações "Jogar novamente" e "Voltar ao início" (decisão D3) e, discreto abaixo delas, "Desafiar alguém" (regra 15). A curiosidade não é quiz, não tem cronômetro nem pontuação. Compartilhamento de resumo ou resultado continua fora do escopo até nova especificação do PO.
8. Sem pontuação, ranking ou avaliação da apresentação.
9. MVP sem contas, autenticação, banco de dados ou histórico persistente. Cada partida é independente.
10. Filtragem e sorteio (`src/core/topic-draw.ts`): dificuldade sempre obrigatória; nenhuma categoria marcada = todas; categoria principal inclui suas subcategorias; subcategoria restringe; seleções combinam por união, sem duplicar temas; sorteio só entre elegíveis, sem repetir na sessão até esgotá-los (depois, novo ciclo); sem elegíveis, resultado explícito `no-eligible-topics` (nunca tema fora do filtro).
11. Idiomas (fase Open Source, aprovado pelo PO): interface e catálogo em português (`pt-BR`, idioma de origem e fallback) e inglês (`en`); em inglês só são sorteados temas traduzidos (sem fallback silencioso; hoje o inglês cobre 100% do catálogo); tema sem tradução só aparece em português, sinalizado, se o idioma for trocado no meio de uma partida; com seletor acessível no cabeçalho de todas as telas. A troca só altera textos, nunca a partida em andamento. A única preferência persistida é o idioma (`localStorage`, chave `liceu:locale`); valor ausente, inválido ou armazenamento indisponível → português.
12. Aviso de saída (aprovado pelo PO): durante pesquisa e apresentação, fechar ou recarregar a página pede confirmação do navegador (`beforeunload`, mensagem genérica do navegador); inativo em todas as outras telas. Sem persistência da partida; não interfere nos cronômetros.
13. Bloco de notas efêmero (aprovado pelo PO): campo de notas aberto na pesquisa e recolhido (mas disponível e editável) na apresentação; o texto vive só em memória durante a partida e é apagado ao iniciar outra partida ou sair dela; nunca é gravado no navegador; limite de 2.000 caracteres; botão opcional "Copiar notas" (área de transferência, quando disponível). Não interfere nos cronômetros.
14. Modo plateia (aprovado pelo PO): opcional, acionado por botão na pesquisa e na apresentação (a tela normal continua sendo a padrão); visão limpa com tema em destaque (na pesquisa também o direcionamento) e o mesmo cronômetro discreto, sem notas nem botão de encerrar; sai com botão, Esc ou ao sair da tela cheia. Tela cheia e tela sempre acesa (Wake Lock) são melhor esforço e falham em silêncio. Não altera prazo, alerta do último minuto nem transição automática.
15. Desafio por link (aprovado pelo PO): na tela final, "Desafiar alguém" envia o tema da partida (Web Share no toque; cópia para a área de transferência no computador; link visível para cópia manual se nada funcionar). O link leva **somente** o id do tema (`?desafio=AAA-000`): sem dificuldade escolhida, nome, resultado ou dado pessoal, e sem servidor. Ao abrir, o id é validado (schema do catálogo, existência e disponibilidade no idioma atual); válido, mostra o convite com tema, classificação e durações (sem o direcionamento) e as opções "Aceitar desafio" (pesquisa começa com esse tema, que entra no histórico da sessão; dificuldade fica pré-escolhida para a próxima partida) e "Prefiro sortear um tema"; inválido, abre a home normal sem erro. O parâmetro é retirado do endereço após a leitura.
16. Ilustração temática (aprovada pelo PO): cada subcategoria tem uma ilustração própria em SVG, ligada ao assunto (nunca figura aleatória), exibida na pesquisa (lateral, só em telas largas), na apresentação, no modo plateia, na curiosidade e no convite de desafio. Interativa e com animação ambiente discreta só na curiosidade e no convite (ponteiro/toque mudam o desenho, ex.: carga na treliça, demanda no gráfico); na pesquisa só anima a entrada e fica parada; estática na apresentação e no modo plateia, para não distrair; puramente decorativa (`aria-hidden`), sem texto; com `prefers-reduced-motion`, sem animação. Subcategoria sem ilustração usa o símbolo da tela. Código em `src/app/components/illustrations/theme/` (geometria pura testada em `geometry.ts`).

## 3. Restrições de escopo (NÃO implementar sem aprovação explícita do PO)

Compartilhamento além do desafio por link (regra 15), banco de dados, autenticação, usuários, histórico, pontuação, rankings, backend, analytics, serviços pagos, qualquer funcionalidade não listada na seção 2. Se uma tarefa exigir decisão de produto ausente, **pergunte ao PO** em vez de assumir; registre a pendência no README (seção "Estado atual").

## 4. Stack e justificativa

| Camada | Escolha | Motivo |
|---|---|---|
| Build/dev | Vite | Gera site 100% estático (hospedagem gratuita), rápido, config mínima |
| UI | React + TypeScript (strict) | Estado de UI complexo (fases, timers) com ecossistema de testes maduro; UI isolada do núcleo, o que mantém a troca de framework barata |
| Dados | JSON + Zod | Conteúdo editável sem código; validação de schema em testes e na carga |
| Testes | Vitest + Testing Library (jsdom) | Mesma config do Vite, relógio falso nativo (`vi.useFakeTimers`) |
| Qualidade | ESLint (flat config) + `tsc --noEmit` | Detecção estática barata |
| Gerenciador | npm | Já disponível; sem dependência extra de tooling |

Alternativas descartadas: Svelte/Solid (bundle menor, mas ecossistema de testes/contribuidores menor — sem ganho que justifique), JS puro (estado de fases/timers fica frágil sem tipagem e componentização), Next/Astro/SSR (complexidade e risco de exigir servidor sem necessidade: não há SEO nem conteúdo dinâmico no servidor). Revisar se surgir necessidade de backend (ex.: compartilhamento com link persistente) — via ADR.

Estilo: CSS próprio com variáveis (tokens) em `src/app/styles/`; sem framework de UI. Identidade definida pelo PO em dezembro de 2026: "Web Pessoal" (internet independente de 1996–2004; substitui a "Biblioteca Clássica Contemporânea"): céu estrelado azul-marinho, cada tela como janela de navegador antigo, papel, recortes rasgados, chanfros, links sublinhados e pixel art; títulos em serifada expressiva. A nostalgia fica na linguagem visual, nunca na usabilidade: nas telas cronometradas prevalecem tema, cronômetro e controles, sem animação. O cenário da janela (título, endereço, botões) é decorativo, `aria-hidden` e sem ação; não criar controles falsos. O cronômetro é um visor de LEDs (`SegmentClock`) que passa de verde-claro a ocre no último minuto (ocre claro, porque o fundo do visor é escuro). Títulos em Source Serif 4, auto-hospedada via `@fontsource-variable` (OFL-1.1), só o subconjunto latin em `src/app/styles/fonts.css`; interface em fontes do sistema (Verdana e equivalentes). Sem CDN. Toda a arte é original do projeto: não incorporar imagens de terceiros sem licença que permita redistribuição, nem elementos de franquias.

## 5. Arquitetura

```
UI (React, src/app)  ──usa──▶  Núcleo do jogo (TS puro, src/core)
        │                              ▲
        └──────usa──▶  Conteúdo (src/content: schema + validação + dados JSON)
```

- **`src/core`**: regras do jogo em TypeScript puro, **sem importar React/DOM**. Relógio, aleatoriedade e armazenamento entram por parâmetro (injeção) para tornar testes determinísticos. Atualmente: configuração de dificuldades (`difficulty.ts`), filtragem/sorteio de temas (`topic-draw.ts`, com `random` injetável) preparação da partida (`match.ts`: `prepareMatch` compõe o sorteio com as durações aprovadas), cronômetro (`countdown.ts`) e máquina de fases (`match-phase.ts`, incluindo a fase `curiosity` entre a apresentação concluída e a tela final).
- **`src/content`**: catálogo. `schema.ts` (Zod), `validate.ts` (schema + integridade referencial), `catalog.ts` (`CATALOG` e `TRANSLATIONS`, validados na carga), `data/content.json` (dados editoriais em pt-BR), `data/translations/<idioma>.json` (traduções por id), `locale.ts` (idiomas suportados) e `localize.ts` (`createCatalogView`: textos no idioma pedido com fallback para o português).
- **`src/app`**: componentes React e estilos. Sem regra de negócio; apenas apresenta estado e dispara ações do núcleo. `App.tsx` orquestra telas e estado da sessão em memória; `screens/` (uma tela por etapa), `components/` (peças reutilizáveis; `pixel/`, com os desenhos em pixel art descritos como texto em `sprites.ts`; e `illustrations/theme/`, com as ilustrações temáticas), `assets/` (texturas em SVG: estrelas, papel, bosque), `hooks/`, `styles/` (fontes → tokens → contornos rasgados → base → componentes → ilustrações temáticas → telas), `i18n/` (textos por idioma em `pt-BR.ts`/`en.ts`, contexto `useI18n` e preferência salva), `links.ts` (links externos) e `selection.ts` (seleção da preparação → `TopicFilter`, sem reinterpretar regras).
- Dependência permitida: `app → core`, `app → content`, `content → core` (apenas tipos/constantes). **Proibido** `core → app`.

Cronômetro e fases (implementados; manter estas garantias ao estender):
- `countdown.ts`: cronômetro baseado em **timestamp-alvo** (`deadline`); tempo restante sempre recalculado de `now`, nunca por contagem de ticks.
- `match-phase.ts`: máquina de fases como reducer puro (pesquisa → pesquisa concluída → apresentação → apresentação concluída → curiosidade → finalizada); o tempo entra pelas ações. Toda transição parte só da fase de origem, então ações repetidas/atrasadas devolvem o **mesmo** estado (transição exatamente uma vez).
- Detalhes e alternativas: `docs/adr/0001-cronometro-por-prazo-e-maquina-de-fases.md`.
- `app/hooks/use-leave-guard.ts`: registra `beforeunload` só enquanto há cronômetro em andamento (mesma condição do ticker); limites dos navegadores documentados no hook.
- `app/hooks/use-ticker.ts`: a UI só consulta o relógio (a cada 250 ms e imediatamente em `visibilitychange`/`pageshow`, pois abas ocultas estrangulam `setInterval`); o relógio é injetável (`App` prop `clock`).

## 6. Estrutura de diretórios

```
/
├─ CLAUDE.md  README.md  CONTRIBUTING.md  CODE_OF_CONDUCT.md
├─ package.json  tsconfig.json  vite.config.ts
├─ eslint.config.js  .editorconfig  .gitignore  index.html
├─ public/               estáticos servidos como estão (favicon.svg)
├─ .github/              modelos de issue/PR (e workflows de CI/deploy)
├─ docs/adr/             decisões arquiteturais (ADR)
├─ docs/conteudo.md      guia de contribuição de conteúdo (manter alinhado a schema/validação)
└─ src/
   ├─ main.tsx            entrada React
   ├─ app/                UI: App.tsx, screens/, components/, hooks/, styles/, i18n/, links.ts, selection.ts
   ├─ core/               regras puras do jogo (+ *.test.ts ao lado)
   ├─ content/            schema, validação e data/content.json
   └─ test/setup.ts       configuração global dos testes
```

Testes ficam ao lado do código (`x.ts` ↔ `x.test.ts`). Criar subpastas apenas quando houver 3+ arquivos coesos.

## 7. Convenções de código

- TypeScript `strict` + `noUncheckedIndexedAccess`. Proibido `any` e `@ts-ignore` sem justificativa em comentário.
- Arquivos `kebab-case` ou nome do componente em `PascalCase.tsx`; funções/variáveis `camelCase`; tipos/componentes `PascalCase`; constantes globais `UPPER_SNAKE_CASE`; ids de categorias/subcategorias `kebab-case` minúsculo; ids de temas no padrão editorial `AAA-000` (ex.: `MAT-001`), estáveis.
- Identificadores de código em inglês; textos exibidos ao usuário têm o português (pt-BR) como origem; documentação em português. Textos de UI nunca ficam nos componentes: ficam em `src/app/i18n/<idioma>.ts`. Todo texto novo entra em todos os idiomas (o tipo `Messages` exige; `messages.test.ts` acusa chave faltante ou vazia).
- Funções pequenas, uma responsabilidade, preferir funções puras e imutabilidade. Erros explícitos (classes de erro/Result); nunca engolir exceções nem retornar valor padrão enganoso.
- Componentes React: funcionais, hooks, lógica não trivial extraída para `core` ou hooks dedicados.
- Acessibilidade: HTML semântico, foco visível, contraste adequado, `aria-live` apropriado para o cronômetro (sem anunciar cada segundo), respeitar `prefers-reduced-motion`.
- Princípios: KISS, DRY, SOLID quando pertinente, separação de responsabilidades. Sem abstração sem 2º uso real.
- Modularização: valores aprovados (durações etc.) em um único lugar; reutilizar antes de criar.

## 8. Testes e qualidade

- Comando único de verificação: `npm run check` (typecheck + lint + testes). Deve passar antes de concluir qualquer tarefa; `npm run build` também quando tocar build/config.
- Deploy (`.github/workflows/deploy.yml`): GitHub Pages a partir de `main` (push ou manual), sempre após `npm run check` + build; artefato `dist/`. Manter `base: './'` no Vite (funciona em `/Liceu-game/` e em domínio próprio). Ativação do Pages e merges em `main` são decisões do PO.
- CI (`.github/workflows/ci.yml`): `npm ci` → typecheck → lint → `validate:content` → testes → build, em PRs e pushes para `main`/`feat/**`. Versão do Node em `.nvmrc`. Manter o workflow usando apenas os scripts do `package.json`.
- Pirâmide: maioria unitário em `core`/`content`; testes de componente (Testing Library) para fluxos de UI; sem E2E até haver fluxo completo.
- Tempo: usar `vi.useFakeTimers()` e relógio injetável. **Proibido** `sleep`/timeouts reais em testes.
- Aleatoriedade: injetar `random`; nunca depender de sorteio real em asserts.
- Dados: o teste em `validate.test.ts` valida o `content.json` real; todo novo conteúdo deve passar nele. Fixtures de teste ficam no teste, **nunca** misturadas ao conteúdo real.
- Bug: escrever primeiro um teste que falhe pela razão certa. **Nunca** enfraquecer/remover asserts ou pular testes para ficar verde; se um teste estiver errado, justifique.
- Relate fielmente: o que foi executado, o que falhou, o que não foi verificado.

## 9. Dados (conteúdo)

- Modelo: `categories[{id, name, subcategories[{id, name}]}]` e `topics[{id, title, guidance, curiosity, source?, categoryId, subcategoryId, difficulty}]`. `guidance` é o direcionamento investigativo (orienta, não entrega resposta). `curiosity` é obrigatória: fato curto (30–70 palavras, conferido pelo teste do catálogo real nos dois idiomas; sem repetição entre temas), verificável e diretamente ligado ao tema, sustentado pela fonte. `source` é opcional no schema (`{label, url}` com URL `https://`; o schema recusa outros protocolos), mas todo tema do catálogo real tem uma (teste); nunca atribuir à fonte o que ela não sustenta. Política de fontes em `docs/conteudo.md`: preferir fonte primária/institucional (publicação revisada por pares, universidade, instituição científica ou governamental, museu, obra de referência); Wikipédia só como ponto de partida ou quando não houver fonte melhor acessível; nunca citar fonte não lida. Questões em aberto (ex.: hipótese de Riemann) ficam em redação neutra até haver aceitação da comunidade especializada. Objetos estritos (campo desconhecido é erro). Novos campos só com especificação do PO; ao adicionar, atualizar schema, validação, testes e esta seção.
- Traduções: `data/translations/<idioma>.json` com `categories{id: nome}`, `subcategories{id: nome}` e `topics{id: {title, guidance, curiosity}}`. Só textos; estrutura, ids e dificuldade vêm do `content.json`. `validateTranslation` rejeita id inexistente, texto vazio e campo desconhecido; cobertura parcial é permitida pelo validador, mas tema sem tradução não é sorteado naquele idioma (`CatalogView.isAvailable`); o inglês cobre 100% dos temas (teste). Categorias/subcategorias traduzidas por completo (teste). Tradução de tema só com revisão humana; nunca inventar tradução não verificada.
- Regras de integridade (em `validate.ts`): ids únicos (categorias, subcategorias e temas) e no padrão, textos não vazios, dificuldade válida, categoria e subcategoria existentes e subcategoria pertencente à categoria do tema.
- A distribuição editorial aprovada e a convenção de um prefixo de id por subcategoria são verificadas em `validate.test.ts` (não em `validate.ts`); ampliar o catálogo exige atualizar esse teste com aprovação do PO.
- Nunca inventar conteúdo para "preencher". Não remover/alterar silenciosamente itens existentes; mudanças de conteúdo são revisáveis em diff.
- Conteúdo é público (vai no bundle): não colocar nada sensível.

## 10. Segurança

- App estático sem backend: sem segredos. **Nunca** commitar `.env`, chaves ou tokens; não usar `VITE_*` para dados sensíveis (vão ao bundle).
- Sem `dangerouslySetInnerHTML`, `eval` ou injeção de HTML a partir de dados; renderizar texto via React. O desafio por link (`src/app/challenge.ts`) valida o parâmetro com o schema de id do catálogo antes de usá-lo; qualquer novo parâmetro de URL segue a mesma regra.
- Validar toda entrada externa (conteúdo, parâmetros de URL, se existirem) com Zod antes de usar.
- Não coletar dados pessoais nem adicionar analytics/terceiros sem aprovação (LGPD). Sem cookies; o único armazenamento persistente é a preferência de idioma (regra 11), nunca dados da partida ou pessoais.
- Rodar `npm audit` ao adicionar/atualizar dependências e tratar achados relevantes.

## 11. Dependências

- Mínimo possível. Antes de adicionar: o problema é real? A plataforma/TS resolve? Mantida, licença compatível, tamanho/impacto no bundle, e sem custo ou conta externa.
- Justificar no PR/commit e registrar no README (seção Stack) se for estrutural. Versões fixadas pelo `package-lock.json` (commitado). Usar `npm install`; sem misturar gerenciadores.
- Proibido: serviços pagos, SDKs de terceiros com rastreamento, dependência de CDN em runtime.

## 12. Documentação

- Manter `README.md` e este arquivo **sincronizados com o código** no mesmo commit da mudança. Não documentar como pronto o que não existe.
- Decisões arquiteturais relevantes: registrar em `docs/adr/NNNN-titulo.md` (contexto, decisão, alternativas, consequências). Existentes: `0001` cronômetro por prazo final e máquina de fases pura; `0002` internacionalização; `0003` desafio por link.
- Ao concluir uma funcionalidade: atualizar "Estado atual" do README e remover pendências resolvidas.
- Comentários explicam o "porquê", não o "o quê".
- Contribuição externa: `CONTRIBUTING.md` (prioridades: conteúdo primeiro; motor do jogo só com justificativa técnica e revisão), `CODE_OF_CONDUCT.md` (Contributor Covenant 2.1, pt-BR), `docs/conteudo.md` e modelos em `.github/`. Ao mudar schema, validação, IDs ou scripts, atualizar esses guias no mesmo commit. Licença: pendente de decisão do PO (não criar `LICENSE` sem aprovação).

## 13. Mudanças arquiteturais

Antes de alterar estrutura, stack, persistência, contratos de dados ou introduzir backend: (1) descrever problema e requisitos reais; (2) comparar ao menos uma alternativa mais simples; (3) registrar ADR; (4) obter aprovação do PO quando afetar produto/custo; (5) implementar em passos pequenos e reversíveis com testes. Evitar escalabilidade especulativa; definir gatilhos mensuráveis para evoluir (ex.: necessidade comprovada de persistência ou compartilhamento por link).

## 14. Fluxo de trabalho

1. Ler este arquivo e o "Estado atual" do README. 2. Confirmar que a tarefa está no escopo aprovado. 3. Planejar critérios de teste. 4. Implementar o mínimo coerente. 5. `npm run check`. 6. Atualizar docs. 7. Relatar resultado, pendências e decisões que dependem do PO.

Comandos: `npm install` · `npm run dev` · `npm run check` · `npm test` · `npm run build` · `npm run preview`.
