import { useEffect, useMemo, useState } from 'react';
import { CATALOG, TRANSLATIONS } from '../content/catalog';
import type { Locale } from '../content/locale';
import { createCatalogView, type Translations } from '../content/localize';
import type { Content, Topic } from '../content/schema';
import { prepareChallengeMatch, prepareMatch, type PreparedMatch } from '../core/match';
import { isTimed, matchReducer, startResearch, type MatchAction, type MatchState } from '../core/match-phase';
import { readChallengeTopic, withoutChallenge, CHALLENGE_PARAM } from './challenge';
import { hasThemeIllustration, ThemeIllustration } from './components/illustrations/theme/ThemeIllustration';
import { RulesDialog } from './components/RulesDialog';
import { useLeaveGuard } from './hooks/use-leave-guard';
import { useTicker } from './hooks/use-ticker';
import { I18nContext, MESSAGES, type I18n } from './i18n/i18n';
import {
  getBrowserStorage,
  readLocalePreference,
  writeLocalePreference,
  type PreferenceStorage,
} from './i18n/preference';
import { ChallengeScreen } from './screens/ChallengeScreen';
import { CuriosityScreen } from './screens/CuriosityScreen';
import { FinalScreen } from './screens/FinalScreen';
import { HomeScreen } from './screens/HomeScreen';
import { PresentationDoneScreen } from './screens/PresentationDoneScreen';
import { PresentationScreen } from './screens/PresentationScreen';
import { ResearchDoneScreen } from './screens/ResearchDoneScreen';
import { ResearchScreen } from './screens/ResearchScreen';
import { SetupScreen } from './screens/SetupScreen';
import { EMPTY_SELECTION, toTopicFilter, type MatchSelection } from './selection';

type Screen =
  | { readonly name: 'home' }
  | { readonly name: 'challenge'; readonly topic: Topic }
  | { readonly name: 'setup' }
  | { readonly name: 'match'; readonly state: MatchState<Topic> };

interface AppProps {
  readonly catalog?: Content;
  /** Traduções do catálogo por idioma; o que faltar aparece em português. */
  readonly translations?: Translations;
  /** Fonte de aleatoriedade do sorteio; injetável para testes determinísticos. */
  readonly random?: () => number;
  /** Relógio em ms; injetável para testes. Só o instante atual importa (nunca ticks). */
  readonly clock?: () => number;
  /**
   * Onde a preferência de idioma é lembrada; `null` desativa a persistência.
   * Padrão: `localStorage` do navegador, quando disponível.
   */
  readonly storage?: PreferenceStorage | null;
  /** Query string da página (desafio por link); padrão: a do navegador. */
  readonly initialSearch?: string;
}

const systemClock = () => Date.now();

/**
 * Orquestra telas e estado da sessão (em memória; só o idioma é persistido). Regras de
 * filtragem, sorteio, durações, cronômetro e fases ficam no núcleo.
 */
export function App({
  catalog = CATALOG,
  translations = TRANSLATIONS,
  random,
  clock = systemClock,
  storage,
  initialSearch,
}: AppProps) {
  const [preferenceStorage] = useState(() => (storage === undefined ? getBrowserStorage() : storage));
  const [locale, setLocaleState] = useState<Locale>(() => readLocalePreference(preferenceStorage));
  // Um link de desafio válido abre o convite; qualquer outro valor cai na home normal.
  const [screen, setScreen] = useState<Screen>(() => {
    const search = initialSearch ?? (typeof window === 'undefined' ? '' : window.location.search);
    const available = createCatalogView(catalog, translations, locale).isAvailable;
    const topic = readChallengeTopic(search, catalog.topics, available);
    return topic ? { name: 'challenge', topic } : { name: 'home' };
  });
  const [selection, setSelection] = useState<MatchSelection>(EMPTY_SELECTION);
  const [drawnIds, setDrawnIds] = useState<ReadonlySet<string>>(() => new Set());
  const [noEligibleTopics, setNoEligibleTopics] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  // Notas da partida atual: só em memória, apagadas ao iniciar outra partida ou sair dela.
  const [notes, setNotes] = useState('');
  // Na primeira tela o foco fica onde o navegador colocou; nas seguintes vai ao título.
  const [hasNavigated, setHasNavigated] = useState(false);
  // Último instante lido do relógio, só para exibição; as transições usam o deadline.
  const [now, setNow] = useState(0);

  const view = useMemo(() => createCatalogView(catalog, translations, locale), [catalog, translations, locale]);

  // Trocar o idioma só altera textos: telas, partida e cronômetros seguem intactos.
  const i18n = useMemo<I18n>(
    () => ({
      locale,
      t: MESSAGES[locale],
      setLocale: (next) => {
        setLocaleState(next);
        writeLocalePreference(preferenceStorage, next);
      },
    }),
    [locale, preferenceStorage],
  );

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // O convite é lido uma vez; tirá-lo do endereço evita reabri-lo ao recarregar a página.
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has(CHALLENGE_PARAM)) return;
    window.history.replaceState(window.history.state, '', withoutChallenge(window.location.href));
  }, []);

  function goTo(next: Screen) {
    setHasNavigated(true);
    if (next.name !== 'match') setNotes('');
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

  // Só há relógio a consultar com cronômetro em andamento (pesquisa ou apresentação).
  const timing = screen.name === 'match' && isTimed(screen.state);
  useTicker(
    timing,
    (instant) => {
      setNow(instant);
      dispatchMatch({ type: 'tick', now: instant });
    },
    clock,
  );
  // Sair ou recarregar durante uma etapa cronometrada perderia a partida: o navegador confirma antes.
  useLeaveGuard(timing);

  function changeSelection(next: MatchSelection) {
    setSelection(next);
    setNoEligibleTopics(false);
  }

  function startMatch() {
    const filter = toTopicFilter(selection);
    if (!filter) return;
    // Só temas completos no idioma ativo são sorteáveis: nada de tema em outro idioma.
    const available = catalog.topics.filter((topic) => view.isAvailable(topic));
    const result = prepareMatch(available, filter, drawnIds, random);
    if (result.status === 'no-eligible-topics') {
      setNoEligibleTopics(true);
      return;
    }
    setDrawnIds(result.drawnIds);
    beginResearch(result.match);
  }

  /** Desafio aceito: sem sorteio; o tema entra no histórico e a dificuldade fica pré-escolhida. */
  function acceptChallenge(topic: Topic) {
    const challenge = prepareChallengeMatch(topic, drawnIds);
    setDrawnIds(challenge.drawnIds);
    setSelection({ ...EMPTY_SELECTION, difficulty: topic.difficulty });
    beginResearch(challenge.match);
  }

  function beginResearch(match: PreparedMatch<Topic>) {
    setNotes('');
    const startedAt = clock();
    setNow(startedAt);
    goTo({ name: 'match', state: startResearch(match, startedAt) });
  }

  /** Inicia a apresentação; o cronômetro parte do instante do clique (D2). */
  function continueToPresentation() {
    const instant = clock();
    setNow(instant);
    dispatchMatch({ type: 'continue', now: instant });
  }

  /** Nova partida: volta à preparação com as escolhas anteriores; o histórico evita repetir temas. */
  function playAgain() {
    setNoEligibleTopics(false);
    goTo({ name: 'setup' });
  }

  const openRules = () => setRulesOpen(true);
  const goHome = () => goTo({ name: 'home' });

  return (
    <I18nContext value={i18n}>
      {screen.name === 'home' && (
        <HomeScreen onStart={() => goTo({ name: 'setup' })} onOpenRules={openRules} focusHeading={hasNavigated} />
      )}
      {screen.name === 'challenge' && (
        <ChallengeScreen
          topic={screen.topic}
          view={view}
          onAccept={() => acceptChallenge(screen.topic)}
          onDecline={() => goTo({ name: 'setup' })}
          onOpenRules={openRules}
          focusHeading={hasNavigated}
          art={
            hasThemeIllustration(screen.topic.subcategoryId) ? (
              <ThemeIllustration subcategoryId={screen.topic.subcategoryId} mode="live" />
            ) : undefined
          }
        />
      )}
      {screen.name === 'setup' && (
        <SetupScreen
          categories={catalog.categories}
          view={view}
          selection={selection}
          onSelectionChange={changeSelection}
          noEligibleTopics={noEligibleTopics}
          onStart={startMatch}
          onBack={goHome}
          onOpenRules={openRules}
          focusHeading={hasNavigated}
        />
      )}
      {screen.name === 'match' && screen.state.phase === 'research' && (
        <ResearchScreen
          match={screen.state.match}
          countdown={screen.state.countdown}
          now={now}
          view={view}
          notes={notes}
          onNotesChange={setNotes}
          onEnd={() => dispatchMatch({ type: 'end-research' })}
        />
      )}
      {screen.name === 'match' && screen.state.phase === 'research-done' && (
        <ResearchDoneScreen
          presentationSeconds={screen.state.match.presentationSeconds}
          onContinue={continueToPresentation}
        />
      )}
      {screen.name === 'match' && screen.state.phase === 'presentation' && (
        <PresentationScreen
          topic={screen.state.match.topic}
          view={view}
          countdown={screen.state.countdown}
          now={now}
          notes={notes}
          onNotesChange={setNotes}
          onEnd={() => dispatchMatch({ type: 'end-presentation' })}
        />
      )}
      {screen.name === 'match' && screen.state.phase === 'presentation-done' && (
        <PresentationDoneScreen onConclude={() => dispatchMatch({ type: 'conclude' })} />
      )}
      {screen.name === 'match' && screen.state.phase === 'curiosity' && (
        <CuriosityScreen
          topic={screen.state.match.topic}
          view={view}
          onContinue={() => dispatchMatch({ type: 'finish' })}
        />
      )}
      {screen.name === 'match' && screen.state.phase === 'finished' && (
        <FinalScreen
          topic={screen.state.match.topic}
          view={view}
          researchSeconds={screen.state.match.researchSeconds}
          onPlayAgain={playAgain}
          onHome={goHome}
        />
      )}
      {rulesOpen && <RulesDialog onClose={() => setRulesOpen(false)} />}
    </I18nContext>
  );
}
