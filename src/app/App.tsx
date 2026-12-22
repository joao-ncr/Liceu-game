import { useMemo, useState } from 'react';
import { CATALOG } from '../content/catalog';
import { buildNameIndex } from '../content/names';
import type { Content, Topic } from '../content/schema';
import { prepareMatch, type PreparedMatch } from '../core/match';
import { RulesDialog } from './components/RulesDialog';
import { HomeScreen } from './screens/HomeScreen';
import { MatchReadyScreen } from './screens/MatchReadyScreen';
import { SetupScreen } from './screens/SetupScreen';
import { EMPTY_SELECTION, toTopicFilter, type MatchSelection } from './selection';

type Screen =
  | { readonly name: 'home' }
  | { readonly name: 'setup' }
  | { readonly name: 'match'; readonly match: PreparedMatch<Topic> };

interface AppProps {
  readonly catalog?: Content;
  /** Fonte de aleatoriedade do sorteio; injetável para testes determinísticos. */
  readonly random?: () => number;
}

/**
 * Orquestra telas e estado da sessão (em memória, sem persistência). Regras de
 * filtragem, sorteio e durações ficam no núcleo (`prepareMatch`).
 */
export function App({ catalog = CATALOG, random }: AppProps) {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [selection, setSelection] = useState<MatchSelection>(EMPTY_SELECTION);
  const [drawnIds, setDrawnIds] = useState<ReadonlySet<string>>(() => new Set());
  const [noEligibleTopics, setNoEligibleTopics] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  // Na primeira tela o foco fica onde o navegador colocou; nas seguintes vai ao título.
  const [hasNavigated, setHasNavigated] = useState(false);

  const names = useMemo(() => buildNameIndex(catalog), [catalog]);

  function goTo(next: Screen) {
    setHasNavigated(true);
    setScreen(next);
  }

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
    goTo({ name: 'match', match: result.match });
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
      {screen.name === 'match' && (
        <MatchReadyScreen match={screen.match} names={names} onExit={() => goTo({ name: 'home' })} />
      )}
      {rulesOpen && <RulesDialog onClose={() => setRulesOpen(false)} />}
    </>
  );
}
