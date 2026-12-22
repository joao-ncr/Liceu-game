import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { LibraryIllustration } from '../components/illustrations/LibraryIllustration';
import { SiteLinks } from '../components/SiteLinks';
import { HOME_COPY } from '../copy';
import { useHeadingFocus } from '../hooks/use-heading-focus';

interface HomeScreenProps {
  readonly onStart: () => void;
  readonly onOpenRules: () => void;
  readonly focusHeading: boolean;
}

export function HomeScreen({ onStart, onOpenRules, focusHeading }: HomeScreenProps) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(focusHeading);

  return (
    <div className="screen screen--home">
      <BrandHeader>
        <SiteLinks onOpenRules={onOpenRules} />
      </BrandHeader>

      <main className="home">
        <section className="home__intro" aria-labelledby="home-title">
          <h1 id="home-title" ref={headingRef} tabIndex={-1} className="home__title">
            Liceu
          </h1>
          <p className="home__tagline">{HOME_COPY.tagline}</p>
          <span className="ochre-rule" aria-hidden="true" />
          <p className="home__description">{HOME_COPY.description}</p>
          <Button trailingIcon="arrow-right" onClick={onStart} className="home__start">
            {HOME_COPY.start}
          </Button>
        </section>

        <div className="home__art">
          <LibraryIllustration />
        </div>
      </main>
    </div>
  );
}
