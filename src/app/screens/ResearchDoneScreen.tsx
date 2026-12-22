import { formatClock } from '../../core/countdown';
import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { Emblem } from '../components/Emblem';
import { Icon } from '../components/Icon';
import { RESEARCH_DONE_COPY } from '../copy';
import { useHeadingFocus } from '../hooks/use-heading-focus';

interface ResearchDoneScreenProps {
  readonly presentationSeconds: number;
  /** Inicia a apresentação: só aqui o cronômetro dela começa (D2). */
  readonly onContinue: () => void;
}

/** Tela 4: transição sem cronômetro em andamento; mostra a duração que virá. */
export function ResearchDoneScreen({ presentationSeconds, onContinue }: ResearchDoneScreenProps) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(true);

  return (
    <div className="screen screen--transition">
      <BrandHeader>
        <p className="stage-duration">
          <Icon name="clock" size={20} />
          <span className="visually-hidden">{RESEARCH_DONE_COPY.presentationLength} </span>
          {formatClock(presentationSeconds * 1000)}
        </p>
      </BrandHeader>
      <main className="transition">
        <Emblem icon="check" />
        <h1 ref={headingRef} tabIndex={-1}>
          {RESEARCH_DONE_COPY.title}
        </h1>
        <p className="transition__message">{RESEARCH_DONE_COPY.message}</p>
        <Button trailingIcon="arrow-right" onClick={onContinue}>
          {RESEARCH_DONE_COPY.continue}
        </Button>
      </main>
    </div>
  );
}
