import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { LibraryIllustration } from '../components/illustrations/LibraryIllustration';
import { SiteLinks } from '../components/SiteLinks';
import { useI18n } from '../i18n/i18n';
import { useHeadingFocus } from '../hooks/use-heading-focus';

interface HomeScreenProps {
  readonly onStart: () => void;
  readonly onOpenRules: () => void;
  readonly focusHeading: boolean;
}

export function HomeScreen({ onStart, onOpenRules, focusHeading }: HomeScreenProps) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(focusHeading);
  const { t } = useI18n();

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
          <p className="home__tagline">{t.home.tagline}</p>
          <span className="ochre-rule" aria-hidden="true" />
          <p className="home__description">{t.home.description}</p>
          <Button trailingIcon="arrow-right" onClick={onStart} className="home__start">
            {t.home.start}
          </Button>
        </section>

        <div className="home__art">
          <LibraryIllustration />
        </div>
      </main>
    </div>
  );
}
