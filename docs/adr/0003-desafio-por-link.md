# ADR 0003 — Desafio por link

**Status:** aceito (dezembro de 2026, aprovado pelo PO)

## Contexto

O PO aprovou um compartilhamento que convida outra pessoa a viver a mesma experiência ("Desafiar alguém"), sem placar nem resultado. O Liceu é um site estático sem backend, sem contas e sem coleta de dados pessoais (CLAUDE.md, seções 3 e 10), e cada partida é independente.

Requisitos:
- abrir o jogo direto no tema de quem desafiou, sem servidor;
- não expor dados pessoais nem resultado;
- tratar o link como entrada externa não confiável;
- funcionar no celular (menu nativo) e no computador.

## Decisão

- O link leva **somente** o id do tema em um parâmetro de consulta: `?desafio=MAT-003`. Ids são estáveis por regra editorial (CLAUDE.md, seção 9), então um link continua válido enquanto o tema existir.
- A leitura (`src/app/challenge.ts`) valida o valor com o mesmo schema de id do catálogo (Zod), exige que o tema exista e que esteja disponível no idioma atual (mesma regra do sorteio). Qualquer outra entrada é ignorada e abre a home normal, sem mensagem de erro.
- O convite mostra tema, classificação e durações; o direcionamento só aparece ao aceitar, quando o cronômetro começa. Aceitar não sorteia (exceção explícita à regra 2) e registra o tema no histórico da sessão.
- Depois de ler, o parâmetro sai do endereço (`history.replaceState`), para que recarregar não reabra o convite.
- O envio (`src/app/share.ts`) usa a Web Share API quando a entrada principal é toque e a área de transferência no computador, com uma alternativa para a outra se a primeira falhar e, por fim, o link visível para cópia manual. Fechar o menu nativo não é erro.

## Alternativas consideradas

- **Parâmetro no fragmento (`#desafio=…`).** Também funciona sem servidor, mas a query string é a forma mais reconhecida por aplicativos de mensagem e pela Web Share; não há vantagem de privacidade relevante, porque o id não é dado pessoal.
- **Levar também a dificuldade ou o nome de quem desafia.** Descartado pelo PO: a dificuldade já é atributo fixo do tema, e um nome seria dado pessoal sem necessidade.
- **Link curto ou página de prévia com servidor.** Exigiria backend e possivelmente terceiros; fora do escopo.

## Consequências

- Nenhuma dependência nova, nenhum dado salvo e nenhum serviço externo.
- Renomear ou remover um id quebraria links já enviados: reforça a regra de que ids são permanentes.
- Prévias ricas em aplicativos de mensagem (Open Graph por tema) ficam fora: o site estático serve a mesma página para todos os links.
