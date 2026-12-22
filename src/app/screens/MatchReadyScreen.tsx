import type { Topic } from '../../content/schema';
import type { PreparedMatch } from '../../core/match';
import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { TopicHeading } from '../components/TopicHeading';
import { useHeadingFocus } from '../hooks/use-heading-focus';

interface MatchReadyScreenProps {
  readonly match: PreparedMatch<Topic>;
  readonly names: ReadonlyMap<string, string>;
  readonly onExit: () => void;
}

/**
 * PROVISÓRIA (Etapa 2): mostra o tema sorteado e os dados preparados para a partida.
 * Será substituída na Etapa 3 pela tela de pesquisa com cronômetro e máquina de fases.
 */
export function MatchReadyScreen({ match, names, onExit }: MatchReadyScreenProps) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(true);

  return (
    <div className="screen screen--match">
      <BrandHeader />
      <main className="match">
        <TopicHeading topic={match.topic} names={names} headingRef={headingRef} />
        <Button variant="secondary" onClick={onExit}>
          Voltar ao início
        </Button>
      </main>
    </div>
  );
}
