# Liceu

Jogo web de aprendizado espontâneo: você recebe um assunto aleatório, tem alguns minutos para pesquisá-lo e depois apresenta oralmente o que aprendeu.

## Objetivo

Divertir, estimular a curiosidade e incentivar o aprendizado sobre assuntos variados. O jogo é individual, mas fica acessível pela internet para que amigos também possam jogar.

## Mecânica principal

Cada partida tem três etapas:

1. **Escolha da dificuldade** (feita pelo jogador).
2. **Sorteio de um assunto** compatível com a dificuldade (apenas o assunto é aleatório).
3. **Pesquisa cronometrada**, seguida de **apresentação cronometrada**.

| Dificuldade | Pesquisa | Apresentação |
|---|---:|---:|
| Fácil | 15 min | 5 min |
| Médio | 10 min | 4 min |
| Difícil | 10 min | 4 min |

Não há pontuação, ranking nem avaliação da apresentação. Cada partida é independente (sem contas ou histórico).

## Funcionalidades previstas

> Ver [Estado atual](#estado-atual-do-desenvolvimento) para o que já existe.

- Seleção de dificuldade e categorias/subcategorias e sorteio de tema com direcionamento investigativo *(motor implementado; interface ainda mínima)*.
- Cronômetros de pesquisa e apresentação com avanço manual, transição automática ao fim do tempo e contagem imune a atrasos da interface.
- Tela de encerramento: curiosidade complementar, nova partida e compartilhamento de resumo (detalhes a definir).
- Categorias e assuntos extensíveis por dados, sem alterar a lógica do jogo.
- Interface personalizada e responsiva (desktop e mobile).

## Stack tecnológica

Vite · React · TypeScript (strict) · Zod · Vitest + Testing Library · ESLint. Fontes Source Serif 4 e Inter auto-hospedadas (`@fontsource-variable`, licença OFL-1.1, apenas subconjunto latin; sem CDN). Versões em [package.json](package.json). Justificativas e alternativas descartadas em [CLAUDE.md](CLAUDE.md#4-stack-e-justificativa).

## Arquitetura em alto nível

Aplicação estática (sem backend). Três camadas com dependência em um só sentido:

- **`src/core`** — regras do jogo em TypeScript puro (sem React/DOM), testáveis de forma determinística.
- **`src/content`** — catálogo (categoria → subcategoria → tema) em JSON, validado por schema e integridade referencial na carga.
- **`src/app`** — interface React, que apenas apresenta estado e aciona o núcleo.

## Estrutura de diretórios

```
├─ CLAUDE.md            governança técnica (sessões do Claude Code)
├─ README.md
├─ package.json  tsconfig.json  vite.config.ts  eslint.config.js
├─ index.html
└─ src/
   ├─ main.tsx
   ├─ app/              interface React: telas, componentes, estilos e textos
   ├─ core/             dificuldades, filtragem e sorteio, preparação da partida, cronômetro e fases + testes
   ├─ content/          schema, validação, catálogo validado e data/content.json (50 temas)
   └─ test/setup.ts
```

## Pré-requisitos

- Node.js 20 ou superior (desenvolvido com Node 24) e npm.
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
npm run typecheck # checagem de tipos
npm run lint      # ESLint
npm run check     # typecheck + lint + testes
```

## Catálogo de temas

Os temas ficam em [src/content/data/content.json](src/content/data/content.json): `categories` (cada uma com suas `subcategories`) e `topics`. Para cadastrar um tema (somente com aprovação do PO), acrescente em `topics`:

```json
{
  "id": "MAT-006",
  "title": "Título do tema",
  "guidance": "Investigue ... (orientação de pesquisa, sem entregar a resposta)",
  "categoryId": "ciencias",
  "subcategoryId": "matematica",
  "difficulty": "easy"
}
```

`difficulty` aceita `easy`, `medium` ou `hard`. Nova categoria ou subcategoria: acrescente em `categories` com `id` em kebab-case. Rode `npm test`: a validação acusa ids repetidos ou fora do padrão, campos ausentes ou desconhecidos e referências inválidas. O teste de distribuição editorial (50 temas, 2 fáceis/2 médios/1 difícil por subcategoria) precisa ser atualizado junto quando o PO aprovar uma ampliação.

## Publicação gratuita (prevista)

O build (`dist/`) é totalmente estático e usa caminhos relativos, podendo ser publicado em hospedagens estáticas gratuitas (por exemplo GitHub Pages, Cloudflare Pages ou Netlify). A escolha do provedor e o pipeline de deploy **ainda não foram definidos nem configurados**; as condições dos planos gratuitos devem ser confirmadas na documentação do provedor no momento da publicação.

## Estado atual do desenvolvimento

**Fase: MVP jogável — jornada completa implementada (Etapa 4); refinamentos e validação final em andamento.**

Existe:
- Estrutura do projeto, tooling (build, typecheck, lint, testes) e documentação.
- Configuração aprovada das durações por dificuldade (`src/core/difficulty.ts`).
- Catálogo editorial aprovado (5 categorias, 10 subcategorias, 50 temas) com schema e validação de integridade (`src/content`).
- Motor de filtragem e sorteio (`src/core/topic-draw.ts`): dificuldade obrigatória, categorias/subcategorias por união (nenhuma marcada = todas), sem repetição na sessão até esgotar os elegíveis, tratamento explícito de ausência de temas.
- Identidade visual "Biblioteca Clássica Contemporânea": tokens, fontes auto-hospedadas e componentes base.
- Home (ilustração editorial em SVG, regras em painel interno, links para GitHub e LinkedIn) e preparação da partida (cartões de dificuldade, filtros de categoria/subcategoria recolhidos, sorteio via `prepareMatch`, aviso de ausência de temas).
- Tela de pesquisa: tema em destaque, cronômetro regressivo por prazo final (sem deriva, correto ao alternar abas), barra de progresso, alerta visual e anúncio único no último minuto, tempo restante no título da aba, encerramento antecipado e automático (exatamente uma vez).
- Transição "Pesquisa concluída!" sem consumir tempo: o cronômetro da apresentação só começa em "Continuar".
- Apresentação cronometrada (mesmo cronômetro, alerta e tratamento de abas), com encerramento antecipado ou automático.
- "Apresentação encerrada!" com "Concluir" e tela final com ilustração e somente "Jogar novamente" (volta à preparação com as escolhas mantidas, sem repetir tema na sessão) e "Voltar ao início".

Não existe ainda: deploy. Fora do MVP por decisão do PO: curiosidade complementar e compartilhamento de resumo.

Pendências dependentes do Product Owner: formato da curiosidade complementar; formato do resumo compartilhável e canal de compartilhamento; confirmação de "Liceu" como nome definitivo; URL do repositório para o link de documentação (`src/app/links.ts`); provedor de hospedagem; idioma(s) do jogo.
