import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { RESEARCH_DONE_COPY } from '../copy';
import { useHeadingFocus } from '../hooks/use-heading-focus';

interface ResearchDoneScreenProps {
  readonly onExit: () => void;
}

/**
 * Tela 4 (transição). PROVISÓRIA na Etapa 3: só confirma o fim da pesquisa e
 * permite voltar ao início. A Etapa 4 acrescenta "Continuar", que inicia o
 * cronômetro da apresentação (D2).
 */
export function ResearchDoneScreen({ onExit }: ResearchDoneScreenProps) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(true);

  return (
    <div className="screen screen--transition">
      <BrandHeader />
      <main className="transition">
        <span className="transition__seal" aria-hidden="true">
          <Icon name="check" size={30} />
        </span>
        <h1 ref={headingRef} tabIndex={-1}>
          {RESEARCH_DONE_COPY.title}
        </h1>
        <p className="transition__message">{RESEARCH_DONE_COPY.message}</p>
        <Button variant="secondary" onClick={onExit}>
          {RESEARCH_DONE_COPY.home}
        </Button>
      </main>
    </div>
  );
}
