# ADR 0002 — Internacionalização (pt-BR e en)

- **Status:** aceita
- **Data:** 2026-12-22
- **Contexto da decisão:** fase Open Source; o PO pediu interface e catálogo em português e inglês, seletor acessível, preferência persistida e fallback seguro para português, sem quebrar a partida em andamento.

## Contexto

Os textos da interface estavam centralizados em um único módulo (`src/app/copy.ts`), só em português. O documento tinha `lang="pt-BR"` fixo. O MVP não persistia nada no navegador. Requisitos:

1. Dois idiomas agora (`pt-BR`, `en`), com mais idiomas possíveis por contribuição.
2. Trocar o idioma a qualquer momento, inclusive durante a pesquisa ou a apresentação, sem afetar tema, cronômetro ou fase.
3. `lang` do documento correto (leitores de tela e hifenização dependem dele).
4. Preferência lembrada entre visitas; valor ausente, inválido ou armazenamento indisponível → português.
5. Sem dependências novas, se possível.

## Decisão

### Interface

- **Textos por idioma em módulos TypeScript** (`src/app/i18n/pt-BR.ts`, `en.ts`). O português define o tipo `Messages`; os demais idiomas são declarados como `Messages`, então o compilador acusa chave faltando, sobrando ou com tipo errado. Textos com variação (plural, minutos, título da aba) são funções no próprio arquivo do idioma.
- **Contexto React** (`I18nContext`, `useI18n`) com `{ locale, t, setLocale }`. O estado do idioma vive no `App`, separado do estado da partida: trocar o idioma re-renderiza textos, mas não toca na máquina de fases nem nos prazos do cronômetro (que são timestamps).
- **Idioma de referência fixo em `src/content/locale.ts`** (`LOCALES`, `DEFAULT_LOCALE`, `isLocale`), porque o catálogo também precisa da lista de idiomas e `content` não pode depender de `app`.
- **Persistência mínima:** apenas a chave `liceu:locale` no `localStorage`, lida e escrita por funções puras com armazenamento injetável (`preference.ts`). Qualquer exceção do armazenamento vira fallback explícito (português na leitura, `false` na escrita), nunca erro para o jogador.
- **Idioma inicial:** a preferência salva ou português. Não detectamos o idioma do navegador nesta versão (decisão reversível: um ponto único em `readLocalePreference`).
- **Seletor:** grupo de botões alternáveis (`aria-pressed`) no cabeçalho de todas as telas, com o nome de cada idioma no próprio idioma (`lang` em cada botão).

### Catálogo

- **Arquivo de tradução por idioma, sobreposto por id** (`src/content/data/translations/en.json`): `categories`, `subcategories` e `topics` mapeiam id → texto. O `content.json` continua em português, intacto, como fonte da estrutura (ids, classificação, dificuldade).
- **Leitura localizada** (`createCatalogView`, em `src/content/localize.ts`): devolve cada texto junto do idioma em que ele realmente está. A UI usa esse idioma para o atributo `lang` e para o aviso de tema não traduzido.
- **Sorteio e filtros intocados:** operam sobre o catálogo em português, por id. O tema sorteado é guardado na partida como objeto do catálogo; o texto exibido é resolvido a cada renderização, então trocar o idioma durante a partida traduz o tema na hora, sem mudar qual tema foi sorteado.
- **Cobertura parcial permitida:** `validateTranslation` exige ids existentes e textos não vazios, mas não exige todos os temas. Nesta entrega: todas as categorias/subcategorias e uma amostra de 10 temas (um por subcategoria, nas três dificuldades); os demais aparecem em português, sinalizados. *(Revisto no adendo abaixo.)*

## Alternativas consideradas

- **Biblioteca de i18n (i18next, FormatJS/react-intl, Lingui):** resolvem plural complexo, formatação e carregamento sob demanda, mas acrescentam dependência e peso de bundle para cerca de 80 textos e dois idiomas, sem ganho real hoje. Gatilho para reavaliar: idiomas com regras de plural que funções simples não cubram bem, ou volume de textos que exija ferramentas de tradução (arquivos de extração, plataformas como Weblate).
- **Campos de tradução dentro de cada tema** (`title: { "pt-BR": "...", "en": "..." }`): tudo num arquivo só, mas muda o contrato de todos os 50 temas, deixa o `content.json` mais pesado para quem contribui em um idioma e mistura revisões de conteúdo e de tradução no mesmo diff.
- **Um `content.json` completo por idioma:** duplicaria ids, classificação e dificuldade, abrindo espaço para divergência entre idiomas (o sorteio poderia mudar conforme o idioma).
- **Textos em JSON em vez de TypeScript:** facilitaria ferramentas externas de tradução, mas perderia a checagem de completude pelo compilador e as funções de formatação. Os textos de conteúdo (catálogo), editados por não programadores, continuam em JSON.
- **Idioma na URL (`?lang=en` ou `/en/`):** daria links compartilháveis por idioma, mas exige roteamento e validação de parâmetro; desnecessário para um app de página única sem SEO.
- **Detectar o idioma do navegador:** bom para visitantes de outros países, mas muda o comportamento padrão aprovado (português). Fica como evolução sob decisão do PO.

## Consequências

- Todo texto novo de interface precisa entrar em todos os idiomas (garantido por tipo e por `messages.test.ts`).
- O jogo passa a gravar um dado no navegador (preferência de idioma). Não é dado pessoal nem de partida; está registrado no CLAUDE.md (regras 9, 11 e seção de segurança).
- Componentes deixam de importar constantes de texto e passam a usar `useI18n()`; componentes renderizados isoladamente (testes) usam o português por padrão.

## Adendo (evolução do catálogo): elegibilidade por idioma

- **Problema observado:** "às vezes, ao iniciar uma partida, o inglês não funciona". Causa: com só 10 de 50 temas traduzidos, o sorteio em inglês caía em tema sem tradução em cerca de 80% das partidas, e ele era exibido em português com um aviso discreto. Inicialização, preferência salva e atributo `lang` estavam corretos.
- **Decisão:** em cada idioma, só temas traduzidos são elegíveis ao sorteio (`CatalogView.isAvailable`, aplicado em `App` antes de `prepareMatch`; o motor de sorteio continua sem saber de idiomas). Sem elegíveis, vale o resultado explícito `no-eligible-topics`, como em qualquer filtro. O fallback marcado para o português permanece apenas para a troca de idioma no meio de uma partida, que nunca troca o tema sorteado.
- **Cobertura:** o inglês passou a cobrir 100% dos temas, incluindo a curiosidade (`topics{id: {title, guidance, curiosity}}`), e um teste exige essa cobertura; com ela, o sorteio é idêntico nos dois idiomas.
- **Alternativa descartada:** manter o fallback no sorteio e só ampliar a tradução. Resolveria o caso atual, mas qualquer tema novo sem tradução reintroduziria o defeito em silêncio.
- **Regressão:** `App.i18n-regression.test.tsx` percorre em inglês todos os temas reais de cada dificuldade, partida após partida, conferindo que nenhuma tela mostra português e que a curiosidade exibida é a do tema sorteado.
