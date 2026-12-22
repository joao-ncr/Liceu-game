import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { FinalIllustration } from '../components/illustrations/LibraryIllustration';
import { FINAL_COPY } from '../copy';
import { useHeadingFocus } from '../hooks/use-heading-focus';

interface FinalScreenProps {
  readonly onPlayAgain: () => void;
  readonly onHome: () => void;
}

/** Tela 7: encerramento definitivo, com ilustração e SOMENTE as duas ações aprovadas (D3). */
export function FinalScreen({ onPlayAgain, onHome }: FinalScreenProps) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(true);

  return (
    <div className="screen screen--final">
      <BrandHeader />
      <main className="final">
        <div className="final__art">
          <FinalIllustration />
        </div>
        <section className="final__content" aria-labelledby="final-title">
          <h1 id="final-title" ref={headingRef} tabIndex={-1} className="final__title">
            {FINAL_COPY.title}
          </h1>
          <p className="final__message">{FINAL_COPY.message}</p>
          <p className="final__closing">{FINAL_COPY.closing}</p>
          <div className="final__actions">
            <Button trailingIcon="refresh" onClick={onPlayAgain}>
              {FINAL_COPY.playAgain}
            </Button>
            <Button variant="secondary" onClick={onHome}>
              {FINAL_COPY.home}
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}
