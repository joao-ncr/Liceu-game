import { BrandHeader } from '../components/BrandHeader';
import { Button } from '../components/Button';
import { PixelSprite } from '../components/pixel/PixelSprite';
import { SiteFooter } from '../components/SiteFooter';
import { SiteLinks } from '../components/SiteLinks';
import { useI18n } from '../i18n/i18n';
import { useHeadingFocus } from '../hooks/use-heading-focus';

interface HomeScreenProps {
  readonly onStart: () => void;
  readonly onOpenRules: () => void;
  readonly focusHeading: boolean;
}

/** Entrada do site: o logotipo sobre o globo, com os links em órbita, e uma única ação principal. */
export function HomeScreen({ onStart, onOpenRules, focusHeading }: HomeScreenProps) {
  const headingRef = useHeadingFocus<HTMLHeadingElement>(focusHeading);
  const { t } = useI18n();

  return (
    <div className="screen screen--home">
      <BrandHeader page="home" />

      <main className="home">
        <div className="home__masthead">
          <span className="stamp" aria-hidden="true">
            <PixelSprite name="globe" scale={1} />
          </span>
          <p className="home__tagline">{t.home.tagline}</p>
          <span className="seal" aria-hidden="true">
            {t.home.seal}
          </span>
        </div>

        <section className="home__hero" aria-labelledby="home-title">
          <div className="logo">
            <span className="logo__orbit" />
            <PixelSprite name="globe" scale={6} className="logo__globe" />
            <span className="logo__orbit logo__orbit--front" />
            <PixelSprite name="saturn" scale={3} className="logo__float logo__float--saturn" />
            <PixelSprite name="book" scale={4} className="logo__float logo__float--book" />
            <PixelSprite name="star" scale={2} className="logo__float logo__float--star" />
            <PixelSprite name="sparkle" scale={4} className="logo__float logo__float--sparkle" />
            <h1 id="home-title" ref={headingRef} tabIndex={-1} className="home__title">
              Liceu
            </h1>
          </div>
          <SiteLinks onOpenRules={onOpenRules} variant="tiles" />
        </section>

        <p className="home__description">{t.home.description}</p>
        <Button trailingIcon="arrow-right" onClick={onStart} className="home__start">
          {t.home.start}
        </Button>

        <ul className="badges">
          {t.home.badges.map((badge) => (
            <li key={badge} className="badge">
              {badge}
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </div>
  );
}
