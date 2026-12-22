# ADR 0001 — Cronômetro por prazo final e máquina de fases pura

- **Status:** aceita
- **Data:** 2026-12-22
- **Escopo:** `src/core/countdown.ts`, `src/core/match-phase.ts`, `src/app/hooks/use-ticker.ts`, `src/app/App.tsx`

## Contexto

O cronômetro é o centro da experiência do Liceu. Requisitos aprovados pelo PO (regra 6 do `CLAUDE.md`, decisões D1, D2 e D4):

- contagem regressiva sem pausa e sem som; alerta apenas visual no último minuto, com um único anúncio acessível;
- o jogador pesquisa **em outras abas**: a contagem precisa continuar correta com a aba do Liceu oculta;
- encerramento antecipado pelo jogador e transição automática ao zerar, **exatamente uma vez**;
- o cronômetro da apresentação só começa quando o jogador clica em "Continuar";
- sem deriva por atrasos de renderização.

Navegadores estrangulam `setInterval` em abas ocultas (até uma execução por minuto) e o atrasam sob carga. Um cronômetro que decrementa um contador a cada tick atrasa e fica errado justamente no caso de uso principal.

## Decisão

1. **Cronômetro por prazo final (`countdown.ts`).** Ao iniciar uma etapa guardamos `startedAt` e `deadline = startedAt + duração`. O tempo restante é sempre `deadline − now`, calculado com o instante atual. Não há estado acumulado por ticks. Funções puras: `remainingMs`, `isExpired`, `remainingFraction`, `isFinalStretch`, `formatClock`.
2. **Máquina de fases como reducer puro (`match-phase.ts`).** Fases: `research → research-done → presentation → presentation-done → finished`. O tempo entra pelas ações (`tick { now }`, `continue { now }`). Cada transição só parte da sua fase de origem; qualquer outra ação devolve **o mesmo objeto de estado**. Isso torna a transição idempotente: ticks repetidos ou atrasados, duplo clique e eventos de visibilidade simultâneos não a duplicam.
3. **A UI só consulta o relógio (`use-ticker.ts`).** Enquanto há etapa cronometrada, um intervalo de 250 ms entrega `clock()` ao App (só para redesenhar) e um tick imediato é feito em `visibilitychange` (aba volta a ficar visível) e `pageshow` (restauração do cache de navegação). O App aplica as ações com atualização funcional de estado, para que ações enfileiradas no mesmo quadro vejam o estado mais recente.
4. **Relógio e aleatoriedade injetáveis** (`App` props `clock` e `random`), permitindo testes determinísticos com `vi.useFakeTimers()`.

## Alternativas consideradas

- **Contador decrementado por `setInterval`.** Mais simples, mas deriva e erra em abas ocultas — descartada por violar o requisito central.
- **Web Worker com timer próprio.** Workers também são estrangulados em segundo plano e acrescentam complexidade de mensagens; não resolve melhor que recalcular pelo prazo.
- **`requestAnimationFrame`.** Não executa em abas ocultas; útil só para fluidez visual, que o intervalo de 250 ms já atende.
- **Biblioteca de máquina de estados (ex.: XState).** Cinco fases e cinco ações cabem num reducer de ~50 linhas; uma dependência não se justifica (`CLAUDE.md` §11).
- **Persistir a partida (localStorage) para sobreviver a recarregamentos.** Fora do MVP (sem armazenamento persistente, regra 9 e §10); ver Consequências.

## Consequências

- A precisão depende apenas do relógio do sistema; com a aba oculta o **número na tela** pode ficar até ~1 min defasado (intervalo estrangulado), mas é corrigido assim que a aba volta, e a transição acontece nesse momento. O título da aba (`m:ss · Pesquisa · Liceu`) também segue o ritmo do intervalo estrangulado.
- Ajuste manual do relógio do sistema durante uma etapa altera o tempo restante (limitado a `[0, duração]`). Aceitável para o MVP.
- Recarregar a página durante uma etapa perde a partida (estado só em memória). Proteção possível (aviso `beforeunload`) depende de decisão do PO.
- Novas fases (ex.: curiosidade complementar) devem seguir o mesmo padrão: transições só a partir da fase de origem, tempo pelas ações, testes de idempotência.

## Verificação

- `src/core/countdown.test.ts` e `src/core/match-phase.test.ts`: cálculo sem deriva, limites, último minuto, transições exatamente uma vez em todas as fases.
- `src/app/App.research.test.tsx` e `src/app/App.journey.test.tsx`: relógio falso cobrindo contagem, abas ocultas (relógio avança sem ticks), encerramento automático/manual, intervalo desligado após a transição e jornada completa.
