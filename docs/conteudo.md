# Guia de contribuição de conteúdo

O conteúdo do Liceu (categorias, subcategorias e temas) fica separado do código, em arquivos JSON validados automaticamente. Para contribuir com temas **não é preciso saber programar**: basta seguir este guia ou usar o formulário de sugestão de tema.

## Duas formas de contribuir

| Caminho | Para quem | Como |
|---|---|---|
| **Sugestão de tema (sem código)** | Qualquer pessoa | Em **Issues → New issue → Sugestão de tema**, preencha o formulário. O mantenedor revisa e converte a sugestão em JSON. |
| **Pull Request** | Quem sabe editar um arquivo e usar o GitHub | Edite `src/content/data/content.json` conforme abaixo, rode o validador e abra um Pull Request. |

## Estrutura do `content.json`

Arquivo: [`src/content/data/content.json`](../src/content/data/content.json). Ele tem duas listas:

```json
{
  "categories": [
    {
      "id": "ciencias",
      "name": "Ciências",
      "subcategories": [
        { "id": "matematica", "name": "Matemática" },
        { "id": "fisica", "name": "Física" }
      ]
    }
  ],
  "topics": [
    {
      "id": "MAT-001",
      "title": "Problema de Monty Hall",
      "guidance": "Investigue o cenário das três portas, a decisão de trocar ou não de porta e como a probabilidade muda após a revelação de uma porta vazia.",
      "curiosity": "Em 1990, Marilyn vos Savant respondeu ao problema em sua coluna ...",
      "source": { "label": "Nome da instituição ou publicação — título da página", "url": "https://..." },
      "categoryId": "ciencias",
      "subcategoryId": "matematica",
      "difficulty": "easy"
    }
  ]
}
```

| Campo | Obrigatório | Regra |
|---|---|---|
| `categories[].id` / `subcategories[].id` | sim | kebab-case minúsculo, sem acentos (`artes-e-cultura`); único em todo o catálogo |
| `categories[].name` / `subcategories[].name` | sim | nome exibido em português |
| `topics[].id` | sim | padrão `AAA-000` (veja abaixo); único e **permanente** |
| `topics[].title` | sim | título curto do tema |
| `topics[].guidance` | sim | direcionamento da pesquisa (veja as regras de texto) |
| `topics[].curiosity` | sim | fato curto sobre o tema, exibido na tela "Você sabia?" (veja as regras de texto) |
| `topics[].source` | não | `{ "label": "...", "url": "https://..." }`: referência que sustenta a curiosidade; só `https://` |
| `topics[].categoryId` | sim | id de uma categoria existente |
| `topics[].subcategoryId` | sim | id de uma subcategoria **dessa** categoria |
| `topics[].difficulty` | sim | `easy`, `medium` ou `hard` |

Campos desconhecidos são rejeitados (protege contra erros de digitação). Novos campos só entram com especificação do mantenedor.

## Identificadores (IDs) sem colisões

- O prefixo de três letras maiúsculas identifica a subcategoria; o número é sequencial dentro dela.
- Prefixos em uso:

  | Prefixo | Subcategoria | Prefixo | Subcategoria |
  |---|---|---|---|
  | `MAT` | Matemática | `HIS` | História |
  | `FIS` | Física | `CIN` | Cinema |
  | `COM` | Computação | `ARQ` | Arquitetura |
  | `ENG` | Engenharia | `ECO` | Economia |
  | `FIL` | Filosofia | `POL` | Política |

- **Novo tema:** use o prefixo da subcategoria e o próximo número livre (o maior número existente daquele prefixo + 1). Ex.: se o último for `MAT-010`, use `MAT-011`.
- **Nova subcategoria:** escolha um prefixo de três letras ainda não usado e comece em `001`.
- **Nunca** altere, renumere ou reaproveite IDs existentes, nem o de um tema removido: eles garantem que o sorteio, as traduções e o histórico de revisões continuem consistentes.
- Se dois Pull Requests escolherem o mesmo número, o validador acusa `id duplicado` em quem integrar por último; basta trocar para o próximo número livre.
- O validador também confere que cada prefixo pertence a uma única subcategoria.

## Criar categorias e subcategorias

1. Acrescente a categoria em `categories` com `id`, `name` e ao menos uma subcategoria.
2. Para uma subcategoria em categoria existente, acrescente-a em `subcategories` dessa categoria.
3. Novas categorias e subcategorias alteram a taxonomia aprovada: **abra uma issue antes** para combinar com o mantenedor.
4. Inclua o nome traduzido no arquivo de tradução de cada idioma (veja [Traduções](#traduções)); o teste exige todas as categorias e subcategorias traduzidas.

## Regras de qualidade do texto

**Título (`title`)**
- Curto e específico (os atuais têm até 7 palavras), sem ponto final.
- Nomeia um fenômeno, conceito, caso ou questão real e verificável.

**Direcionamento (`guidance`)**
- Começa com “Investigue…”, como todos os temas existentes, seguido do que pesquisar.
- **Orienta sem entregar a resposta**: indica o que pesquisar, não as conclusões.
- Uma ou duas frases, terminando com ponto final.
- Neutro e factual; em temas controversos, apresente as perspectivas sem tomar partido.

**Curiosidade (`curiosity`)**
- Um fato curto, de **30 a 70 palavras** (o teste do catálogo real confere a faixa nos dois idiomas), **verificável** e diretamente ligado ao tema; não é pergunta nem quiz.
- Acrescenta algo que o direcionamento não diz e não entrega a "resposta" da pesquisa: é um complemento para depois da apresentação.
- Sem datas relativas ("recentemente", "hoje em dia") que envelheçam; prefira fatos estáveis.
- Cada afirmação (nomes, datas, números, citações) precisa estar **na fonte citada**. Detalhe que a fonte não traz sai do texto, mesmo que pareça conhecido.
- Anedotas famosas, mas sem comprovação, só entram apresentadas como relato ("segundo fulano…") ou, melhor, como o próprio mito desmentido pela fonte.
- Em questões em aberto ou disputadas, mantenha neutralidade: não apresente como fato estabelecido um anúncio que ainda não foi revisado e aceito pela comunidade especializada.
- Curiosidades não se repetem entre temas (teste).

**Fonte (`source`)**
- Escolha a fonte mais confiável disponível, nesta ordem de preferência:
  1. publicação revisada por pares (artigo original; o resumo no PubMed serve quando o texto integral é pago);
  2. universidades e centros de pesquisa;
  3. instituições científicas ou governamentais (NASA, CERN, bancos centrais, laboratórios nacionais);
  4. museus, bibliotecas e arquivos;
  5. organizações internacionais (ONU, UNESCO);
  6. obras de referência reconhecidas (Stanford Encyclopedia of Philosophy, MacTutor, Britannica, NobelPrize.org);
  7. a obra original em domínio público, quando a curiosidade cita o próprio texto (Project Gutenberg).
- A **Wikipédia é ponto de partida**, não fonte final preferida: use as referências dela para chegar à fonte primária ou institucional. Ela só permanece quando não houver fonte melhor acessível que sustente o fato.
- **Abra a página e confira** que ela existe, que o endereço funciona e que o texto confirma cada afirmação. Nunca atribua a uma instituição algo que você não leu nela, nem cite uma fonte que não conseguiu acessar.
- Endereço sempre `https://` (o schema recusa outros protocolos); prefira endereços estáveis (página do artigo, não resultado de busca).
- O rótulo identifica quem publica e o quê, por exemplo `Stanford Encyclopedia of Philosophy — Zeno’s Paradoxes` ou `Hafele e Keating, Science (1972) — PubMed`. A mesma fonte é exibida em todos os idiomas.

**Dificuldade (`difficulty`)**: é atributo editorial fixo do tema.
- `easy`: conceito acessível, explicável com exemplos.
- `medium`: conectar conceitos, explicar um mecanismo ou comparar perspectivas.
- `hard`: questão específica, implicações ou controvérsias, sem exigir conhecimento especializado inacessível.

**Também não aceitamos:** textos copiados de outras fontes, conteúdo ofensivo ou com dados pessoais, temas que dependam de notícias do momento e textos gerados automaticamente sem revisão humana dos fatos.

## Traduções

O português é o idioma de origem. Cada outro idioma tem um arquivo em `src/content/data/translations/` (hoje: [`en.json`](../src/content/data/translations/en.json)) que **sobrepõe textos por ID**, sem repetir a estrutura do catálogo:

```json
{
  "categories": { "ciencias": "Sciences" },
  "subcategories": { "matematica": "Mathematics" },
  "topics": {
    "MAT-001": {
      "title": "Monty Hall problem",
      "guidance": "Investigate the three-door scenario, ...",
      "curiosity": "In 1990, Marilyn vos Savant answered the puzzle ..."
    }
  }
}
```

- Só se traduzem textos (`name`, `title`, `guidance`, `curiosity`); a fonte é a mesma em todos os idiomas. IDs, categoria, subcategoria e dificuldade vêm sempre do `content.json`, então filtros e sorteio são idênticos em todos os idiomas.
- **Todo tema novo precisa entrar já traduzido** (título, direcionamento e curiosidade): o teste exige que o inglês cubra 100% dos temas. Em um idioma, tema sem tradução não é sorteado; só aparece em português, marcado com `lang="pt-BR"` e um aviso, se o jogador trocar de idioma no meio da partida.
- Categorias e subcategorias precisam estar todas traduzidas (aparecem nos filtros).
- O validador acusa ID inexistente (geralmente erro de digitação), texto vazio e campo desconhecido.
- Mantenha as mesmas regras de qualidade do português; em inglês, o direcionamento começa com “Investigate…”.
- Traduza o sentido, não palavra por palavra: o texto deve soar natural para quem lê inglês, sem acrescentar nem retirar fatos em relação ao português (os dois precisam ser sustentados pela mesma fonte).
- Use o nome consagrado em inglês de obras, conceitos e lugares (ex.: *The Spirit of the Laws*, *Bicycle Thieves*), não uma tradução literal.
- Ortografia britânica com sufixo `-ize` (padrão Oxford: *behaviour*, *centre*, *organize*), como no restante do arquivo; mantenha a terminologia já usada em outros temas.
- **Tradução precisa ser revisada por quem domina os dois idiomas.** Não envie traduções automáticas sem revisão.
- No momento, o inglês cobre todas as categorias, subcategorias e temas. Revisões das traduções são bem-vindas.

## Estado da revisão editorial

Os 100 temas originais (curiosidades, fontes e traduções para o inglês) foram revisados e aprovados pelo mantenedor em dezembro de 2026.

A ampliação de dezembro de 2026 (Química, Biologia, Inteligência Artificial, Engenharia da Computação, Cortes e Dinastias, Brasil e Moda; 70 temas) foi aprovada pelo mantenedor; 18 desses temas citam a Wikipédia. As traduções para o inglês da ampliação também foram revisadas pelo mantenedor.

- Entre os 100 temas originais, 55 citam fontes primárias ou institucionais e 45 citam a Wikipédia, todas aprovadas. Trocar uma fonte por outra mais especializada é uma melhoria bem-vinda: leia a nova fonte e confirme que ela sustenta cada detalhe do texto.
- **Hipótese de Riemann (MAT-005):** a curiosidade segue o status do Clay Mathematics Institute. Só mude a redação quando esse status mudar ou houver aceitação ampla da comunidade especializada. Verificar zeros por computador não equivale a uma demonstração.

## Distribuição editorial

O catálogo aprovado tem 5 categorias, 17 subcategorias e 170 temas (10 por subcategoria; cada subcategoria com 4 fáceis, 4 médios e 2 difíceis, numerados de 001 a 010). Essa distribuição é verificada em [`src/content/validate.test.ts`](../src/content/validate.test.ts). Ao propor uma ampliação, atualize a taxonomia esperada nesse teste (os totais derivam dela) **no mesmo Pull Request**; a nova distribuição só entra com aprovação do mantenedor.

## Rodar os validadores

```bash
npm ci                    # na primeira vez
npm run validate:content  # valida o catálogo real e suas traduções
npm run check             # verificação completa (tipos, lint e todos os testes)
```

Mensagens de erro apontam o campo e o problema, por exemplo:

```
Conteúdo inválido:
- topics.12.difficulty: Invalid option: expected one of "easy"|"medium"|"hard"
- topics: id duplicado "MAT-006"
- topics: "MAT-006" referencia subcategoria inexistente "matematicas"
```

## Passo a passo para um tema novo

1. Confira se o assunto já não existe (título e conteúdo) e se a dificuldade combina com as regras acima.
2. Reserve o próximo ID livre do prefixo da subcategoria; nunca reaproveite IDs.
3. Escreva título e direcionamento em português.
4. Escolha a curiosidade a partir de uma fonte da lista de preferência, lida por você, e escreva o texto só com o que ela sustenta.
5. Traduza título, direcionamento e curiosidade para `en.json`, com o mesmo ID.
6. Rode `npm run validate:content` e `npm run check`.

## Abrir o Pull Request

1. Faça um fork do repositório e crie uma branch (ex.: `conteudo/mat-006`).
2. Edite os arquivos de conteúdo e rode `npm run validate:content`.
3. Faça commit no padrão `feat(conteudo): adiciona MAT-006 (Paradoxo do aniversário)`.
4. Abra o Pull Request e marque no modelo o tipo **Conteúdo**. O CI valida o catálogo automaticamente.

Prefira Pull Requests pequenos (poucos temas por vez): a revisão editorial fica mais rápida e cuidadosa.
