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

- **Novo tema:** use o prefixo da subcategoria e o próximo número livre (o maior número existente daquele prefixo + 1). Ex.: se o último for `MAT-005`, use `MAT-006`.
- **Nova subcategoria:** escolha um prefixo de três letras ainda não usado e comece em `001`.
- **Nunca** altere, renumere ou reaproveite IDs existentes, nem o de um tema removido: eles garantem que o sorteio, as traduções e o histórico de revisões continuem consistentes.
- Se dois Pull Requests escolherem o mesmo número, o validador acusa `id duplicado` em quem integrar por último; basta trocar para o próximo número livre.
- O validador também confere que cada prefixo pertence a uma única subcategoria.

## Criar categorias e subcategorias

1. Acrescente a categoria em `categories` com `id`, `name` e ao menos uma subcategoria.
2. Para uma subcategoria em categoria existente, acrescente-a em `subcategories` dessa categoria.
3. Novas categorias e subcategorias alteram a taxonomia aprovada: **abra uma issue antes** para combinar com o mantenedor.

## Regras de qualidade do texto

**Título (`title`)**
- Curto e específico (os atuais têm até 7 palavras), sem ponto final.
- Nomeia um fenômeno, conceito, caso ou questão real e verificável.

**Direcionamento (`guidance`)**
- Começa com “Investigue…”, como todos os temas existentes, seguido do que pesquisar.
- **Orienta sem entregar a resposta**: indica o que pesquisar, não as conclusões.
- Uma ou duas frases, terminando com ponto final.
- Neutro e factual; em temas controversos, apresente as perspectivas sem tomar partido.

**Dificuldade (`difficulty`)**: é atributo editorial fixo do tema.
- `easy`: conceito acessível, explicável com exemplos.
- `medium`: conectar conceitos, explicar um mecanismo ou comparar perspectivas.
- `hard`: questão específica, implicações ou controvérsias, sem exigir conhecimento especializado inacessível.

**Também não aceitamos:** textos copiados de outras fontes, conteúdo ofensivo ou com dados pessoais, temas que dependam de notícias do momento e textos gerados automaticamente sem revisão humana dos fatos.

## Distribuição editorial

O catálogo aprovado tem 5 categorias × 2 subcategorias e 50 temas (cada subcategoria com 2 fáceis, 2 médios e 1 difícil). Essa distribuição é verificada em [`src/content/validate.test.ts`](../src/content/validate.test.ts). Ao propor uma ampliação, atualize os números esperados nesse teste **no mesmo Pull Request**; a nova distribuição só entra com aprovação do mantenedor.

## Rodar os validadores

```bash
npm ci                    # na primeira vez
npm run validate:content  # valida o catálogo real
npm run check             # verificação completa (tipos, lint e todos os testes)
```

Mensagens de erro apontam o campo e o problema, por exemplo:

```
Conteúdo inválido:
- topics.12.difficulty: Invalid option: expected one of "easy"|"medium"|"hard"
- topics: id duplicado "MAT-006"
- topics: "MAT-006" referencia subcategoria inexistente "matematicas"
```

## Abrir o Pull Request

1. Faça um fork do repositório e crie uma branch (ex.: `conteudo/mat-006`).
2. Edite os arquivos de conteúdo e rode `npm run validate:content`.
3. Faça commit no padrão `feat(conteudo): adiciona MAT-006 (Paradoxo do aniversário)`.
4. Abra o Pull Request e marque no modelo o tipo **Conteúdo**. O CI valida o catálogo automaticamente.

Prefira Pull Requests pequenos (poucos temas por vez): a revisão editorial fica mais rápida e cuidadosa.
