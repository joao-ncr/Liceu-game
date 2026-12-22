import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { Emblem } from '../components/Emblem';
import { PRESENTATION_DONE_COPY } from '../copy';
import { useHeadingFocus } from '../hooks/use-heading-focus';

interface PresentationDoneScreenProps {
  readonly onConclude: () => void;
}

/** Tela 6: conclusão positiva, sem notas, pontuação ou avaliação (D3). */
export function PresentationDoneScreen({ onConclude }: PresentationDoneScreenProps) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(true);

  return (
    <div className="screen screen--transition">
      <BrandHeader />
      <main className="transition">
        <Emblem icon="check" />
        <h1 ref={headingRef} tabIndex={-1}>
          {PRESENTATION_DONE_COPY.title}
        </h1>
        <p className="transition__message">{PRESENTATION_DONE_COPY.message}</p>
        <Button trailingIcon="arrow-right" onClick={onConclude}>
          {PRESENTATION_DONE_COPY.conclude}
        </Button>
      </main>
    </div>
  );
}
