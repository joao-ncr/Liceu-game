import { useMemo, useState } from 'react';
import { CATALOG } from '../content/catalog';
import { buildNameIndex } from '../content/names';
import type { Content, Topic } from '../content/schema';
import { prepareMatch } from '../core/match';
import { matchReducer, startResearch, type MatchAction, type MatchState } from '../core/match-phase';
import { RulesDialog } from './components/RulesDialog';
import { useTicker } from './hooks/use-ticker';
import { HomeScreen } from './screens/HomeScreen';
import { ResearchDoneScreen } from './screens/ResearchDoneScreen';
import { ResearchScreen } from './screens/ResearchScreen';
import { SetupScreen } from './screens/SetupScreen';
import { EMPTY_SELECTION, toTopicFilter, type MatchSelection } from './selection';

type Screen =
  | { readonly name: 'home' }
  | { readonly name: 'setup' }
  | { readonly name: 'match'; readonly state: MatchState<Topic> };

interface AppProps {
  readonly catalog?: Content;
  /** Fonte de aleatoriedade do sorteio; injetável para testes determinísticos. */
  readonly random?: () => number;
  /** Relógio em ms; injetável para testes. Só o instante atual importa (nunca ticks). */
  readonly clock?: () => number;
}

const systemClock = () => Date.now();

/**
 * Orquestra telas e estado da sessão (em memória, sem persistência). Regras de
 * filtragem, sorteio, durações, cronômetro e fases ficam no núcleo.
 */
export function App({ catalog = CATALOG, random, clock = systemClock }: AppProps) {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [selection, setSelection] = useState<MatchSelection>(EMPTY_SELECTION);
  const [drawnIds, setDrawnIds] = useState<ReadonlySet<string>>(() => new Set());
  const [noEligibleTopics, setNoEligibleTopics] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  // Na primeira tela o foco fica onde o navegador colocou; nas seguintes vai ao título.
  const [hasNavigated, setHasNavigated] = useState(false);
  // Último instante lido do relógio, só para exibição; as transições usam o deadline.
  const [now, setNow] = useState(0);

  const names = useMemo(() => buildNameIndex(catalog), [catalog]);

  function goTo(next: Screen) {
    setHasNavigated(true);
    setScreen(next);
  }

  /**
   * Aplica uma ação à máquina de fases. Atualização funcional: mesmo com ações
   * enfileiradas (tick + clique no mesmo quadro), cada uma vê o estado mais recente,
   * e o reducer ignora as que chegam depois da transição.
   */
  function dispatchMatch(action: MatchAction) {
    setScreen((current) => {
      if (current.name !== 'match') return current;
      const next = matchReducer(current.state, action);
      return next === current.state ? current : { ...current, state: next };
    });
  }

  const researching = screen.name === 'match' && screen.state.phase === 'research';
  useTicker(
    researching,
    (instant) => {
      setNow(instant);
      dispatchMatch({ type: 'tick', now: instant });
    },
    clock,
  );

  function changeSelection(next: MatchSelection) {
    setSelection(next);
    setNoEligibleTopics(false);
  }

  function startMatch() {
    const filter = toTopicFilter(selection);
    if (!filter) return;
    const result = prepareMatch(catalog.topics, filter, drawnIds, random);
    if (result.status === 'no-eligible-topics') {
      setNoEligibleTopics(true);
      return;
    }
    setDrawnIds(result.drawnIds);
    const startedAt = clock();
    setNow(startedAt);
    goTo({ name: 'match', state: startResearch(result.match, startedAt) });
  }

  const openRules = () => setRulesOpen(true);

  return (
    <>
      {screen.name === 'home' && (
        <HomeScreen
          onStart={() => goTo({ name: 'setup' })}
          onOpenRules={openRules}
          focusHeading={hasNavigated}
        />
      )}
      {screen.name === 'setup' && (
        <SetupScreen
          categories={catalog.categories}
          selection={selection}
          onSelectionChange={changeSelection}
          noEligibleTopics={noEligibleTopics}
          onStart={startMatch}
          onBack={() => goTo({ name: 'home' })}
          onOpenRules={openRules}
          focusHeading={hasNavigated}
        />
      )}
      {screen.name === 'match' && screen.state.phase === 'research' && (
        <ResearchScreen
          match={screen.state.match}
          countdown={screen.state.countdown}
          now={now}
          names={names}
          onEnd={() => dispatchMatch({ type: 'end-research' })}
        />
      )}
      {screen.name === 'match' && screen.state.phase === 'research-done' && (
        <ResearchDoneScreen onExit={() => goTo({ name: 'home' })} />
      )}
      {rulesOpen && <RulesDialog onClose={() => setRulesOpen(false)} />}
    </>
  );
}
